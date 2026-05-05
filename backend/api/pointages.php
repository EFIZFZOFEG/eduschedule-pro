<?php
require_once '../config/database.php';
require_once '../middleware/auth.php';

header('Content-Type: application/json');

$utilisateur = verifierJWT();
if ($utilisateur['role'] !== 'enseignant') {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Accès réservé aux enseignants']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$token_qr = $data['token_qr'] ?? '';

if (!$token_qr) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Token manquant']);
    exit;
}

$db = getDB();

$stmt = $db->prepare("
    SELECT c.*, m.libelle as matiere, cl.libelle as classe, e.nom, e.prenom, e.email
    FROM creneaux c
    JOIN matieres m ON c.id_matiere = m.id
    JOIN classes cl ON c.id_classe = cl.id
    JOIN enseignants e ON c.id_enseignant = e.id
    WHERE c.qr_token = ? AND c.qr_expire > NOW()
");
$stmt->execute([$token_qr]);
$creneau = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$creneau) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Token invalide ou expiré. Contactez l\'administrateur.']);
    exit;
}

if ($creneau['id_enseignant'] != $utilisateur['id_lien']) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Ce token ne correspond pas à votre séance']);
    exit;
}

$heure_prevue = strtotime($creneau['heure_debut']);
$heure_actuelle = time();
$difference_minutes = abs($heure_actuelle - $heure_prevue) / 60;

if ($difference_minutes > 15) {
    $statut = $heure_actuelle > $heure_prevue ? 'retard' : 'en_avance';
} else {
    $statut = 'a_l_heure';
}

$heure_reelle = date('H:i:s');
$stmt = $db->prepare("
    INSERT INTO pointages (id_creneau, heure_pointage_reelle, statut, ip_source, token_utilise, date_creation)
    VALUES (?, ?, ?, ?, ?, NOW())
");
$stmt->execute([
    $creneau['id'],
    $heure_reelle,
    $statut,
    $_SERVER['REMOTE_ADDR'],
    $token_qr
]);

$stmt = $db->prepare("UPDATE creneaux SET qr_token = NULL, qr_expire = NULL WHERE id = ?");
$stmt->execute([$creneau['id']]);

if ($statut === 'retard') {
    // TODO: Envoyer notification au surveillant
}

echo json_encode([
    'success' => true,
    'message' => 'Pointage enregistré',
    'statut' => $statut,
    'matiere' => $creneau['matiere'],
    'classe' => $creneau['classe'],
    'heure_prevue' => $creneau['heure_debut'],
    'heure_reelle' => $heure_reelle
]);
