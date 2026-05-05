<?php
/**
 * EduSchedule Pro — ISGE / RST 2025-2026
 * Fichier : backend/api/auth.php
 * Rôle    : Login et Logout
 * Auteur  : Faouazia
 *
 * POST /api/auth.php?action=login  → Connexion
 * POST /api/auth.php?action=logout → Déconnexion
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/connexion.php';
require_once __DIR__ . '/../middleware/auth_middleware.php';

$action = $_GET['action'] ?? '';

switch ($action) {

    // ---------------------------------------------------
    // LOGIN
    // ---------------------------------------------------
    case 'login':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);
            echo json_encode(['succes' => false, 'message' => 'Méthode non autorisée.']);
            exit();
        }

        $corps      = json_decode(file_get_contents('php://input'), true);
        $email      = trim($corps['email'] ?? '');
        $motDePasse = trim($corps['password'] ?? '');

        if (empty($email) || empty($motDePasse)) {
            http_response_code(400);
            echo json_encode(['succes' => false, 'message' => 'Email et mot de passe obligatoires.']);
            exit();
        }

        $pdo     = obtenirConnexion();
        $requete = $pdo->prepare(
            "SELECT id, email, mot_de_passe_hash, role, nom_affichage, actif
             FROM utilisateurs WHERE email = :email LIMIT 1"
        );
        $requete->execute([':email' => $email]);
        $utilisateur = $requete->fetch();

        if (!$utilisateur || !$utilisateur['actif']) {
            http_response_code(401);
            echo json_encode(['succes' => false, 'message' => 'Email ou mot de passe incorrect.']);
            exit();
        }

        if (!password_verify($motDePasse, $utilisateur['mot_de_passe_hash'])) {
            http_response_code(401);
            echo json_encode(['succes' => false, 'message' => 'Email ou mot de passe incorrect.']);
            exit();
        }

        // Mise à jour dernière connexion
        $pdo->prepare("UPDATE utilisateurs SET derniere_connexion = NOW() WHERE id = :id")
            ->execute([':id' => $utilisateur['id']]);

        // Génération du token JWT
        $token = genererJWT($utilisateur);

        // Enregistrement dans les logs
        $pdo->prepare(
            "INSERT INTO logs_activite (id_utilisateur, action, details_json, ip)
             VALUES (:id, 'LOGIN', :details, :ip)"
        )->execute([
            ':id'      => $utilisateur['id'],
            ':details' => json_encode(['email' => $email]),
            ':ip'      => $_SERVER['REMOTE_ADDR'] ?? 'inconnue'
        ]);

        http_response_code(200);
        echo json_encode([
            'succes'  => true,
            'message' => 'Connexion réussie. Bienvenue sur EduSchedule Pro.',
            'token'   => $token,
            'utilisateur' => [
                'id'    => $utilisateur['id'],
                'nom'   => $utilisateur['nom_affichage'],
                'role'  => $utilisateur['role'],
                'email' => $utilisateur['email']
            ]
        ]);
        break;

    // ---------------------------------------------------
    // LOGOUT
    // ---------------------------------------------------
    case 'logout':
        $utilisateur = verifierJWT();
        $pdo = obtenirConnexion();
        $pdo->prepare(
            "INSERT INTO logs_activite (id_utilisateur, action, ip)
             VALUES (:id, 'LOGOUT', :ip)"
        )->execute([
            ':id' => $utilisateur['id'],
            ':ip' => $_SERVER['REMOTE_ADDR'] ?? 'inconnue'
        ]);

        http_response_code(200);
        echo json_encode(['succes' => true, 'message' => 'Déconnexion réussie.']);
        break;

    default:
        http_response_code(404);
        echo json_encode(['succes' => false, 'message' => 'Action non reconnue.']);
        break;
}
