<?php
/**
 * EduSchedule Pro — ISGE / RST 2025-2026
 * Fichier : backend/api/salles.php
 * Rôle    : CRUD des salles
 * Auteur  : Faouazia
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/connexion.php';
require_once __DIR__ . '/../middleware/auth_middleware.php';

$methode = $_SERVER['REQUEST_METHOD'];
$id      = $_GET['id'] ?? null;

switch ($methode) {

    case 'GET':
        verifierJWT();
        $pdo = obtenirConnexion();
        if ($id) {
            $req = $pdo->prepare("SELECT * FROM salles WHERE id = :id");
            $req->execute([':id' => $id]);
            $salle = $req->fetch();
            if (!$salle) { http_response_code(404); echo json_encode(['succes' => false, 'message' => 'Salle introuvable.']); exit(); }
            echo json_encode(['succes' => true, 'data' => $salle]);
        } else {
            $disponible = $_GET['disponible'] ?? null;
            $sql = "SELECT * FROM salles";
            $params = [];
            if ($disponible !== null) { $sql .= " WHERE disponible = :dispo"; $params[':dispo'] = $disponible; }
            $sql .= " ORDER BY batiment, code";
            $req = $pdo->prepare($sql);
            $req->execute($params);
            $salles = $req->fetchAll();
            echo json_encode(['succes' => true, 'data' => $salles, 'total' => count($salles)]);
        }
        break;

    case 'POST':
        verifierRole(['administrateur']);
        $pdo   = obtenirConnexion();
        $corps = json_decode(file_get_contents('php://input'), true);
        $code        = trim($corps['code'] ?? '');
        $libelle     = trim($corps['libelle'] ?? '');
        $capacite    = intval($corps['capacite'] ?? 0);
        $batiment    = trim($corps['batiment'] ?? '');
        $equipements = trim($corps['equipements'] ?? '');

        if (empty($code) || empty($libelle) || $capacite <= 0) {
            http_response_code(400); echo json_encode(['succes' => false, 'message' => 'Code, libellé et capacité sont obligatoires.']); exit();
        }

        $check = $pdo->prepare("SELECT id FROM salles WHERE code = :code");
        $check->execute([':code' => $code]);
        if ($check->fetch()) { http_response_code(409); echo json_encode(['succes' => false, 'message' => 'Ce code de salle existe déjà.']); exit(); }

        $req = $pdo->prepare(
            "INSERT INTO salles (code, libelle, capacite, batiment, equipements)
             VALUES (:code, :libelle, :capacite, :batiment, :equipements)"
        );
        $req->execute([':code' => $code, ':libelle' => $libelle, ':capacite' => $capacite, ':batiment' => $batiment, ':equipements' => $equipements]);
        http_response_code(201);
        echo json_encode(['succes' => true, 'message' => 'Salle créée avec succès.', 'id' => $pdo->lastInsertId()]);
        break;

    case 'PUT':
        verifierRole(['administrateur']);
        if (!$id) { http_response_code(400); echo json_encode(['succes' => false, 'message' => 'ID manquant.']); exit(); }
        $pdo   = obtenirConnexion();
        $corps = json_decode(file_get_contents('php://input'), true);
        $libelle     = trim($corps['libelle'] ?? '');
        $capacite    = intval($corps['capacite'] ?? 0);
        $batiment    = trim($corps['batiment'] ?? '');
        $equipements = trim($corps['equipements'] ?? '');
        $disponible  = intval($corps['disponible'] ?? 1);

        if (empty($libelle) || $capacite <= 0) {
            http_response_code(400); echo json_encode(['succes' => false, 'message' => 'Libellé et capacité sont obligatoires.']); exit();
        }

        $req = $pdo->prepare(
            "UPDATE salles SET libelle = :libelle, capacite = :capacite,
             batiment = :batiment, equipements = :equipements, disponible = :disponible
             WHERE id = :id"
        );
        $req->execute([':libelle' => $libelle, ':capacite' => $capacite, ':batiment' => $batiment, ':equipements' => $equipements, ':disponible' => $disponible, ':id' => $id]);
        echo json_encode(['succes' => true, 'message' => 'Salle modifiée avec succès.']);
        break;

    case 'DELETE':
        verifierRole(['administrateur']);
        if (!$id) { http_response_code(400); echo json_encode(['succes' => false, 'message' => 'ID manquant.']); exit(); }
        $pdo = obtenirConnexion();
        $pdo->prepare("UPDATE salles SET disponible = 0 WHERE id = :id")->execute([':id' => $id]);
        echo json_encode(['succes' => true, 'message' => 'Salle désactivée avec succès.']);
        break;

    default:
        http_response_code(405);
        echo json_encode(['succes' => false, 'message' => 'Méthode non autorisée.']);
        break;
}
