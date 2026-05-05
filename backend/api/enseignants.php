<?php
/**
 * EduSchedule Pro — ISGE / RST 2025-2026
 * Fichier : backend/api/enseignants.php
 * Rôle    : CRUD des enseignants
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
            $req = $pdo->prepare("SELECT * FROM enseignants WHERE id = :id");
            $req->execute([':id' => $id]);
            $enseignant = $req->fetch();
            if (!$enseignant) { http_response_code(404); echo json_encode(['succes' => false, 'message' => 'Enseignant introuvable.']); exit(); }
            echo json_encode(['succes' => true, 'data' => $enseignant]);
        } else {
            $statut     = $_GET['statut'] ?? null;
            $specialite = $_GET['specialite'] ?? null;
            $sql = "SELECT * FROM enseignants WHERE actif = 1";
            $params = [];
            if ($statut)     { $sql .= " AND statut = :statut";         $params[':statut']     = $statut; }
            if ($specialite) { $sql .= " AND specialite LIKE :specialite"; $params[':specialite'] = "%$specialite%"; }
            $sql .= " ORDER BY nom, prenom";
            $req = $pdo->prepare($sql);
            $req->execute($params);
            $enseignants = $req->fetchAll();
            echo json_encode(['succes' => true, 'data' => $enseignants, 'total' => count($enseignants)]);
        }
        break;

    case 'POST':
        verifierRole(['administrateur']);
        $pdo   = obtenirConnexion();
        $corps = json_decode(file_get_contents('php://input'), true);
        $matricule   = trim($corps['matricule'] ?? '');
        $nom         = trim($corps['nom'] ?? '');
        $prenom      = trim($corps['prenom'] ?? '');
        $email       = trim($corps['email'] ?? '');
        $telephone   = trim($corps['telephone'] ?? '');
        $specialite  = trim($corps['specialite'] ?? '');
        $statut      = trim($corps['statut'] ?? 'vacataire');
        $taux_horaire = floatval($corps['taux_horaire'] ?? 0);

        if (empty($nom) || empty($prenom) || empty($email) || empty($matricule)) {
            http_response_code(400); echo json_encode(['succes' => false, 'message' => 'Matricule, nom, prénom et email sont obligatoires.']); exit();
        }

        // Vérifier email unique
        $check = $pdo->prepare("SELECT id FROM enseignants WHERE email = :email");
        $check->execute([':email' => $email]);
        if ($check->fetch()) { http_response_code(409); echo json_encode(['succes' => false, 'message' => 'Cet email est déjà utilisé.']); exit(); }

        $req = $pdo->prepare(
            "INSERT INTO enseignants (matricule, nom, prenom, email, telephone, specialite, statut, taux_horaire)
             VALUES (:matricule, :nom, :prenom, :email, :tel, :specialite, :statut, :taux)"
        );
        $req->execute([
            ':matricule'  => $matricule,
            ':nom'        => $nom,
            ':prenom'     => $prenom,
            ':email'      => $email,
            ':tel'        => $telephone,
            ':specialite' => $specialite,
            ':statut'     => $statut,
            ':taux'       => $taux_horaire,
        ]);

        // Créer aussi un compte utilisateur pour l'enseignant
        $motDePasse = password_hash('isge2026', PASSWORD_BCRYPT);
        $pdo->prepare(
            "INSERT INTO utilisateurs (email, mot_de_passe_hash, role, id_lien, nom_affichage, actif)
             VALUES (:email, :mdp, 'enseignant', :id_lien, :nom, 1)"
        )->execute([
            ':email'   => $email,
            ':mdp'     => $motDePasse,
            ':id_lien' => $pdo->lastInsertId(),
            ':nom'     => $nom . ' ' . $prenom,
        ]);

        http_response_code(201);
        echo json_encode(['succes' => true, 'message' => 'Enseignant créé avec succès. Mot de passe par défaut : isge2026']);
        break;

    case 'PUT':
        verifierRole(['administrateur']);
        if (!$id) { http_response_code(400); echo json_encode(['succes' => false, 'message' => 'ID manquant.']); exit(); }
        $pdo   = obtenirConnexion();
        $corps = json_decode(file_get_contents('php://input'), true);
        $nom        = trim($corps['nom'] ?? '');
        $prenom     = trim($corps['prenom'] ?? '');
        $telephone  = trim($corps['telephone'] ?? '');
        $specialite = trim($corps['specialite'] ?? '');
        $statut     = trim($corps['statut'] ?? 'vacataire');
        $taux_horaire = floatval($corps['taux_horaire'] ?? 0);

        if (empty($nom) || empty($prenom)) {
            http_response_code(400); echo json_encode(['succes' => false, 'message' => 'Nom et prénom sont obligatoires.']); exit();
        }

        $req = $pdo->prepare(
            "UPDATE enseignants SET nom = :nom, prenom = :prenom, telephone = :tel,
             specialite = :specialite, statut = :statut, taux_horaire = :taux WHERE id = :id"
        );
        $req->execute([
            ':nom'        => $nom,
            ':prenom'     => $prenom,
            ':tel'        => $telephone,
            ':specialite' => $specialite,
            ':statut'     => $statut,
            ':taux'       => $taux_horaire,
            ':id'         => $id,
        ]);
        echo json_encode(['succes' => true, 'message' => 'Enseignant modifié avec succès.']);
        break;

    case 'DELETE':
        verifierRole(['administrateur']);
        if (!$id) { http_response_code(400); echo json_encode(['succes' => false, 'message' => 'ID manquant.']); exit(); }
        $pdo = obtenirConnexion();
        // Désactiver plutôt que supprimer
        $pdo->prepare("UPDATE enseignants SET actif = 0 WHERE id = :id")->execute([':id' => $id]);
        echo json_encode(['succes' => true, 'message' => 'Enseignant désactivé avec succès.']);
        break;

    default:
        http_response_code(405);
        echo json_encode(['succes' => false, 'message' => 'Méthode non autorisée.']);
        break;
}
