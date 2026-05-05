<?php
require_once '../config/database.php';
require_once '../middleware/auth.php';

$utilisateur = verifierJWT();
if ($utilisateur['role'] !== 'administrateur') {
    http_response_code(403);
    header('Content-Type: application/json');
    echo json_encode(['success' => false, 'message' => 'Accès réservé aux administrateurs']);
    exit;
}

function genererTokenUnique() {
    return bin2hex(random_bytes(8));
}

// POST - Générer un nouveau QR-Code
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');

    $id_creneau = isset($_GET['id']) ? intval($_GET['id']) : 0;

    if (!$id_creneau) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'ID créneau manquant']);
        exit;
    }

    $db = getDB();

    $stmt = $db->prepare("SELECT * FROM creneaux WHERE id = ?");
    $stmt->execute([$id_creneau]);
    $creneau = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$creneau) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Créneau non trouvé']);
        exit;
    }

    if ($creneau['qr_token'] && strtotime($creneau['qr_expire']) > time()) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'QR-Code déjà actif pour cette séance']);
        exit;
    }

    $token = genererTokenUnique();
    $expire = date('Y-m-d H:i:s', strtotime('+2 hours'));

    $stmt = $db->prepare("UPDATE creneaux SET qr_token = ?, qr_expire = ? WHERE id = ?");
    $stmt->execute([$token, $expire, $id_creneau]);

    $stmt = $db->prepare("INSERT INTO logs_activite (id_utilisateur, action, details_json, date_heure) VALUES (?, 'qr_genere', ?, NOW())");
    $stmt->execute([$utilisateur['id'], json_encode(['id_creneau' => $id_creneau, 'token' => $token])]);

    echo json_encode([
        'success' => true,
        'message' => 'QR-Code généré avec succès',
        'token' => $token,
        'expire' => $expire
    ]);
}

// GET - Récupérer ou afficher l'image QR
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $id_creneau = isset($_GET['id']) ? intval($_GET['id']) : 0;

    $db = getDB();
    $stmt = $db->prepare("SELECT qr_token, qr_expire, heure_debut, jour FROM creneaux WHERE id = ?");
    $stmt->execute([$id_creneau]);
    $creneau = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$creneau || !$creneau['qr_token']) {
        http_response_code(404);
        header('Content-Type: application/json');
        echo json_encode(['success' => false, 'message' => 'QR-Code non trouvé']);
        exit;
    }

    // Si demande d'image
    if (isset($_GET['image']) && $_GET['image'] == '1') {
        $token = $creneau['qr_token'];
        $taille = isset($_GET['size']) ? intval($_GET['size']) : 200;

        // Utiliser l'API externe goqr.me (gratuite, pas de clé API nécessaire)
        $qrUrl = "https://api.qrserver.com/v1/create-qr-code/?size={$taille}x{$taille}&data=" . urlencode($token);

        // Récupérer l'image et la renvoyer
        $imageData = @file_get_contents($qrUrl);

        if ($imageData) {
            header('Content-Type: image/png');
            header('Cache-Control: max-age=3600');
            echo $imageData;
        } else {
            // Fallback : rediriger
            header('Location: ' . $qrUrl);
        }
        exit;
    }

    // Sinon renvoyer JSON
    header('Content-Type: application/json');
    echo json_encode([
        'success' => true,
        'token' => $creneau['qr_token'],
        'expire' => $creneau['qr_expire'],
        'validite' => strtotime($creneau['qr_expire']) > time() ? 'actif' : 'expire'
    ]);
}
