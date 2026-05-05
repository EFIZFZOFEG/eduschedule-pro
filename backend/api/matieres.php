<?php
/**
 * EduSchedule Pro — ISGE / RST 2025-2026
 * Fichier : backend/api/matieres.php
 * Rôle    : CRUD des matières
 * Auteur  : Faouazia
 *
 * GET    /api/matieres.php          → Liste toutes les matières
 * GET    /api/matieres.php?id=1     → Détail d'une matière
 * POST   /api/matieres.php          → Créer une matière (admin)
 * PUT    /api/matieres.php?id=1     → Modifier une matière (admin)
 * DELETE /api/matieres.php?id=1     → Supprimer une matière (admin)
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/connexion.php';
require_once __DIR__ . '/../middleware/auth_middleware.php';

$methode = $_SERVER['REQUEST_METHOD'];
$id      = $_GET['id'] ?? null;

switch ($methode) {

    // -------------------------------------------------------
    // GET — Liste ou détail
    // -------------------------------------------------------
    case 'GET':
        $utilisateur = verifierJWT();
        $pdo = obtenirConnexion();

        if ($id) {
            $req = $pdo->prepare("SELECT * FROM matieres WHERE id = :id");
            $req->execute([':id' => $id]);
            $matiere = $req->fetch();

            if (!$matiere) {
                http_response_code(404);
                echo json_encode(['succes' => false, 'message' => 'Matière introuvable.']);
                exit();
            }

            echo json_encode(['succes' => true, 'data' => $matiere]);

        } else {
            $type = $_GET['type'] ?? null;
            if ($type) {
                $req = $pdo->prepare("SELECT * FROM matieres WHERE type_matiere = :type ORDER BY libelle");
                $req->execute([':type' => $type]);
            } else {
                $req = $pdo->prepare("SELECT * FROM matieres ORDER BY libelle");
                $req->execute();
            }
            $matieres = $req->fetchAll();
            echo json_encode(['succes' => true, 'data' => $matieres, 'total' => count($matieres)]);
        }
        break;

    // -------------------------------------------------------
    // POST — Créer une matière
    // -------------------------------------------------------
    case 'POST':
        verifierRole(['administrateur']);
        $pdo   = obtenirConnexion();
        $corps = json_decode(file_get_contents('php://input'), true);

        $code                = trim($corps['code'] ?? '');
        $libelle             = trim($corps['libelle'] ?? '');
        $volume_horaire_total = intval($corps['volume_horaire_total'] ?? 0);
        $coefficient         = intval($corps['coefficient'] ?? 1);
        $type_matiere        = trim($corps['type_matiere'] ?? 'cours');

        if (empty($code) || empty($libelle) || $volume_horaire_total <= 0) {
            http_response_code(400);
            echo json_encode(['succes' => false, 'message' => 'Code, libellé et volume horaire sont obligatoires.']);
            exit();
        }

        // Vérifier si le code existe déjà
        $check = $pdo->prepare("SELECT id FROM matieres WHERE code = :code");
        $check->execute([':code' => $code]);
        if ($check->fetch()) {
            http_response_code(409);
            echo json_encode(['succes' => false, 'message' => 'Ce code de matière existe déjà.']);
            exit();
        }

        $req = $pdo->prepare(
            "INSERT INTO matieres (code, libelle, volume_horaire_total, coefficient, type_matiere)
             VALUES (:code, :libelle, :volume, :coeff, :type)"
        );
        $req->execute([
            ':code'    => $code,
            ':libelle' => $libelle,
            ':volume'  => $volume_horaire_total,
            ':coeff'   => $coefficient,
            ':type'    => $type_matiere,
        ]);

        http_response_code(201);
        echo json_encode([
            'succes'  => true,
            'message' => 'Matière créée avec succès.',
            'id'      => $pdo->lastInsertId()
        ]);
        break;

    // -------------------------------------------------------
    // PUT — Modifier une matière
    // -------------------------------------------------------
    case 'PUT':
        verifierRole(['administrateur']);

        if (!$id) {
            http_response_code(400);
            echo json_encode(['succes' => false, 'message' => 'ID de la matière manquant.']);
            exit();
        }

        $pdo   = obtenirConnexion();
        $corps = json_decode(file_get_contents('php://input'), true);

        $libelle             = trim($corps['libelle'] ?? '');
        $volume_horaire_total = intval($corps['volume_horaire_total'] ?? 0);
        $coefficient         = intval($corps['coefficient'] ?? 1);
        $type_matiere        = trim($corps['type_matiere'] ?? 'cours');

        if (empty($libelle) || $volume_horaire_total <= 0) {
            http_response_code(400);
            echo json_encode(['succes' => false, 'message' => 'Libellé et volume horaire sont obligatoires.']);
            exit();
        }

        $req = $pdo->prepare(
            "UPDATE matieres
             SET libelle = :libelle, volume_horaire_total = :volume,
                 coefficient = :coeff, type_matiere = :type
             WHERE id = :id"
        );
        $req->execute([
            ':libelle' => $libelle,
            ':volume'  => $volume_horaire_total,
            ':coeff'   => $coefficient,
            ':type'    => $type_matiere,
            ':id'      => $id,
        ]);

        echo json_encode(['succes' => true, 'message' => 'Matière modifiée avec succès.']);
        break;

    // -------------------------------------------------------
    // DELETE — Supprimer une matière
    // -------------------------------------------------------
    case 'DELETE':
        verifierRole(['administrateur']);

        if (!$id) {
            http_response_code(400);
            echo json_encode(['succes' => false, 'message' => 'ID de la matière manquant.']);
            exit();
        }

        $pdo = obtenirConnexion();
        $req = $pdo->prepare("DELETE FROM matieres WHERE id = :id");
        $req->execute([':id' => $id]);

        echo json_encode(['succes' => true, 'message' => 'Matière supprimée avec succès.']);
        break;

    default:
        http_response_code(405);
        echo json_encode(['succes' => false, 'message' => 'Méthode non autorisée.']);
        break;
}
