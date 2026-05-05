<?php
/**
 * EduSchedule Pro — ISGE / RST 2025-2026
 * Fichier : backend/api/qrcode.php
 * Rôle    : Générer et afficher le QR-Code d'un créneau
 * Auteur  : Faouazia
 *
 * GET /api/qrcode.php?id_creneau=5 → Image QR PNG
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/connexion.php';
require_once __DIR__ . '/../middleware/auth_middleware.php';

verifierJWT();

$id_creneau = intval($_GET['id_creneau'] ?? 0);
if (!$id_creneau) {
    http_response_code(400);
    echo json_encode(['succes' => false, 'message' => 'ID créneau manquant.']);
    exit();
}

$pdo = obtenirConnexion();
$req = $pdo->prepare(
    "SELECT cr.*, m.libelle as matiere, e.nom, e.prenom, c.libelle as classe
     FROM creneaux cr
     JOIN matieres m ON cr.id_matiere = m.id
     JOIN enseignants e ON cr.id_enseignant = e.id
     JOIN emploi_temps et ON cr.id_emploi_temps = et.id
     JOIN classes c ON et.id_classe = c.id
     WHERE cr.id = :id"
);
$req->execute([':id' => $id_creneau]);
$creneau = $req->fetch();

if (!$creneau) {
    http_response_code(404);
    echo json_encode(['succes' => false, 'message' => 'Créneau introuvable.']);
    exit();
}

// Retourner les infos du QR (le frontend génère l'image QR)
header('Content-Type: application/json');
echo json_encode([
    'succes'     => true,
    'token'      => $creneau['qr_token'],
    'expire'     => $creneau['qr_expire'],
    'utilise'    => $creneau['qr_utilise'],
    'creneau'    => [
        'matiere'     => $creneau['matiere'],
        'enseignant'  => $creneau['nom'] . ' ' . $creneau['prenom'],
        'classe'      => $creneau['classe'],
        'jour'        => $creneau['jour'],
        'heure_debut' => $creneau['heure_debut'],
        'heure_fin'   => $creneau['heure_fin'],
    ]
]);
