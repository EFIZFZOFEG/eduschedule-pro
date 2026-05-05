<?php
/**
 * EduSchedule Pro — ISGE / RST 2025-2026
 * Fichier : backend/api/classes.php
 * Rôle    : CRUD des classes
 * Auteur  : Faouazia
 *
 * GET    /api/classes.php             → Liste toutes les classes
 * GET    /api/classes.php?id=1        → Détail d'une classe
 * POST   /api/classes.php             → Créer une classe (admin)
 * PUT    /api/classes.php?id=1        → Modifier une classe (admin)
 * DELETE /api/classes.php?id=1        → Supprimer une classe (admin)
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
            // Détail d'une classe
            $req = $pdo->prepare("SELECT * FROM classes WHERE id = :id");
            $req->execute([':id' => $id]);
            $classe = $req->fetch();

            if (!$classe) {
                http_response_code(404);
                echo json_encode(['succes' => false, 'message' => 'Classe introuvable.']);
                exit();
            }

            echo json_encode(['succes' => true, 'data' => $classe]);

        } else {
            // Liste toutes les classes
            $annee = $_GET['annee'] ?? null;
            if ($annee) {
                $req = $pdo->prepare("SELECT * FROM classes WHERE annee_academique = :annee ORDER BY niveau, code");
                $req->execute([':annee' => $annee]);
            } else {
                $req = $pdo->prepare("SELECT * FROM classes ORDER BY niveau, code");
                $req->execute();
            }
            $classes = $req->fetchAll();
            echo json_encode(['succes' => true, 'data' => $classes, 'total' => count($classes)]);
        }
        break;

    // -------------------------------------------------------
    // POST — Créer une classe
    // -------------------------------------------------------
    case 'POST':
        verifierRole(['administrateur']);
        $pdo   = obtenirConnexion();
        $corps = json_decode(file_get_contents('php://input'), true);

        $code            = trim($corps['code'] ?? '');
        $libelle         = trim($corps['libelle'] ?? '');
        $niveau          = trim($corps['niveau'] ?? '');
        $effectif        = intval($corps['effectif'] ?? 0);
        $annee_academique = trim($corps['annee_academique'] ?? '2025-2026');

        if (empty($code) || empty($libelle) || empty($niveau)) {
            http_response_code(400);
            echo json_encode(['succes' => false, 'message' => 'Code, libellé et niveau sont obligatoires.']);
            exit();
        }

        // Vérifier si le code existe déjà
        $check = $pdo->prepare("SELECT id FROM classes WHERE code = :code");
        $check->execute([':code' => $code]);
        if ($check->fetch()) {
            http_response_code(409);
            echo json_encode(['succes' => false, 'message' => 'Ce code de classe existe déjà.']);
            exit();
        }

        $req = $pdo->prepare(
            "INSERT INTO classes (code, libelle, niveau, effectif, annee_academique)
             VALUES (:code, :libelle, :niveau, :effectif, :annee)"
        );
        $req->execute([
            ':code'    => $code,
            ':libelle' => $libelle,
            ':niveau'  => $niveau,
            ':effectif'=> $effectif,
            ':annee'   => $annee_academique,
        ]);

        http_response_code(201);
        echo json_encode([
            'succes'  => true,
            'message' => 'Classe créée avec succès.',
            'id'      => $pdo->lastInsertId()
        ]);
        break;

    // -------------------------------------------------------
    // PUT — Modifier une classe
    // -------------------------------------------------------
    case 'PUT':
        verifierRole(['administrateur']);

        if (!$id) {
            http_response_code(400);
            echo json_encode(['succes' => false, 'message' => 'ID de la classe manquant.']);
            exit();
        }

        $pdo   = obtenirConnexion();
        $corps = json_decode(file_get_contents('php://input'), true);

        $libelle  = trim($corps['libelle'] ?? '');
        $niveau   = trim($corps['niveau'] ?? '');
        $effectif = intval($corps['effectif'] ?? 0);

        if (empty($libelle) || empty($niveau)) {
            http_response_code(400);
            echo json_encode(['succes' => false, 'message' => 'Libellé et niveau sont obligatoires.']);
            exit();
        }

        $req = $pdo->prepare(
            "UPDATE classes SET libelle = :libelle, niveau = :niveau, effectif = :effectif
             WHERE id = :id"
        );
        $req->execute([
            ':libelle'  => $libelle,
            ':niveau'   => $niveau,
            ':effectif' => $effectif,
            ':id'       => $id,
        ]);

        echo json_encode(['succes' => true, 'message' => 'Classe modifiée avec succès.']);
        break;

    // -------------------------------------------------------
    // DELETE — Supprimer une classe
    // -------------------------------------------------------
    case 'DELETE':
        verifierRole(['administrateur']);

        if (!$id) {
            http_response_code(400);
            echo json_encode(['succes' => false, 'message' => 'ID de la classe manquant.']);
            exit();
        }

        $pdo = obtenirConnexion();
        $req = $pdo->prepare("DELETE FROM classes WHERE id = :id");
        $req->execute([':id' => $id]);

        echo json_encode(['succes' => true, 'message' => 'Classe supprimée avec succès.']);
        break;

    default:
        http_response_code(405);
        echo json_encode(['succes' => false, 'message' => 'Méthode non autorisée.']);
        break;
}