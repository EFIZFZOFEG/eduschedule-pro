<?php
/**
 * EduSchedule Pro — ISGE / RST 2025-2026
 * Fichier : backend/api/cahiers.php
 * Auteur  : Evance
 */
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/connexion.php';
require_once __DIR__ . '/../middleware/auth_middleware.php';

$methode = $_SERVER['REQUEST_METHOD'];
$id      = $_GET['id'] ?? null;
$action  = $_GET['action'] ?? null;

switch ($methode) {
    case 'GET':
        verifierJWT();
        $pdo = obtenirConnexion();
        if ($id) {
            $req = $pdo->prepare("SELECT ct.*, cr.jour, cr.heure_debut, cr.heure_fin, m.libelle as matiere, e.nom, e.prenom, c.libelle as classe FROM cahiers_texte ct JOIN creneaux cr ON ct.id_creneau = cr.id JOIN matieres m ON cr.id_matiere = m.id JOIN enseignants e ON cr.id_enseignant = e.id JOIN emploi_temps et ON cr.id_emploi_temps = et.id JOIN classes c ON et.id_classe = c.id WHERE ct.id = :id");
            $req->execute([':id' => $id]);
            $cahier = $req->fetch();
            if (!$cahier) { http_response_code(404); echo json_encode(['succes' => false, 'message' => 'Cahier introuvable.']); exit(); }
            $reqS = $pdo->prepare("SELECT * FROM signatures WHERE id_cahier = :id");
            $reqS->execute([':id' => $id]);
            $cahier['signatures'] = $reqS->fetchAll();
            $reqT = $pdo->prepare("SELECT * FROM travaux_demandes WHERE id_cahier = :id");
            $reqT->execute([':id' => $id]);
            $cahier['travaux'] = $reqT->fetchAll();
            echo json_encode(['succes' => true, 'data' => $cahier]);
        } else {
            $id_creneau = $_GET['id_creneau'] ?? null;
            $id_classe  = $_GET['id_classe'] ?? null;
            $mois       = $_GET['mois'] ?? null;
            $sql = "SELECT ct.*, m.libelle as matiere, e.nom, e.prenom FROM cahiers_texte ct JOIN creneaux cr ON ct.id_creneau = cr.id JOIN matieres m ON cr.id_matiere = m.id JOIN enseignants e ON cr.id_enseignant = e.id WHERE 1=1";
            $params = [];
            if ($id_creneau) { $sql .= " AND ct.id_creneau = :id_creneau"; $params[':id_creneau'] = $id_creneau; }
            if ($mois)       { $sql .= " AND MONTH(ct.date_creation) = :mois"; $params[':mois'] = $mois; }
            $sql .= " ORDER BY ct.date_creation DESC";
            $req = $pdo->prepare($sql);
            $req->execute($params);
            echo json_encode(['succes' => true, 'data' => $req->fetchAll()]);
        }
        break;

    case 'POST':
        $utilisateur = verifierJWT();
        $pdo  = obtenirConnexion();
        $corps = json_decode(file_get_contents('php://input'), true);

        // Signer un cahier
        if ($action === 'signer' && $id) {
            verifierRole(['delegue', 'enseignant']);
            $signature_base64 = $corps['signature_base64'] ?? '';
            $type = $corps['type'] ?? $utilisateur['role'];
            $pdo->prepare("INSERT INTO signatures (id_cahier, type_signataire, id_utilisateur, signature_base64, horodatage) VALUES (:cahier, :type, :user, :sig, NOW())")
                ->execute([':cahier' => $id, ':type' => $type, ':user' => $utilisateur['id'], ':sig' => $signature_base64]);
            $nouveau_statut = ($type === 'delegue') ? 'signe_delegue' : 'cloture';
            $pdo->prepare("UPDATE cahiers_texte SET statut = :statut WHERE id = :id")->execute([':statut' => $nouveau_statut, ':id' => $id]);
            echo json_encode(['succes' => true, 'message' => 'Signature enregistrée.']);
            exit();
        }

        // Clôturer une séance
        if ($action === 'cloture' && $id) {
            verifierRole(['enseignant']);
            $heure_fin        = $corps['heure_fin'] ?? date('H:i:s');
            $signature_base64 = $corps['signature_base64'] ?? '';
            $pdo->prepare("UPDATE cahiers_texte SET heure_fin_reelle = :heure, statut = 'cloture' WHERE id = :id")->execute([':heure' => $heure_fin, ':id' => $id]);
            $pdo->prepare("UPDATE creneaux SET statut = 'termine' WHERE id = (SELECT id_creneau FROM cahiers_texte WHERE id = :id)")->execute([':id' => $id]);
            if ($signature_base64) {
                $pdo->prepare("INSERT INTO signatures (id_cahier, type_signataire, id_utilisateur, signature_base64, horodatage) VALUES (:cahier, 'enseignant', :user, :sig, NOW())")
                    ->execute([':cahier' => $id, ':user' => $utilisateur['id'], ':sig' => $signature_base64]);
            }
            echo json_encode(['succes' => true, 'message' => 'Séance clôturée avec succès.']);
            exit();
        }

        // Créer un cahier
        verifierRole(['delegue']);
        $id_creneau         = intval($corps['id_creneau'] ?? 0);
        $titre_cours        = trim($corps['titre_cours'] ?? '');
        $contenu_json       = json_encode($corps['contenu_json'] ?? []);
        $niveau_avancement  = trim($corps['niveau_avancement'] ?? '');
        $observations       = trim($corps['observations'] ?? '');
        $travaux            = $corps['travaux'] ?? [];

        if (!$id_creneau || empty($titre_cours)) {
            http_response_code(400); echo json_encode(['succes' => false, 'message' => 'Créneau et titre du cours sont obligatoires.']); exit();
        }

        $pdo->beginTransaction();
        try {
            $req = $pdo->prepare("INSERT INTO cahiers_texte (id_creneau, id_delegue, titre_cours, contenu_json, niveau_avancement, observations) VALUES (:creneau, :delegue, :titre, :contenu, :niveau, :obs)");
            $req->execute([':creneau' => $id_creneau, ':delegue' => $utilisateur['id'], ':titre' => $titre_cours, ':contenu' => $contenu_json, ':niveau' => $niveau_avancement, ':obs' => $observations]);
            $id_cahier = $pdo->lastInsertId();
            foreach ($travaux as $t) {
                $pdo->prepare("INSERT INTO travaux_demandes (id_cahier, description, date_limite, type) VALUES (:cahier, :desc, :date, :type)")
                    ->execute([':cahier' => $id_cahier, ':desc' => $t['description'], ':date' => $t['date_limite'] ?? null, ':type' => $t['type'] ?? 'devoir']);
            }
            $pdo->commit();
            http_response_code(201);
            echo json_encode(['succes' => true, 'message' => 'Cahier créé avec succès.', 'id' => $id_cahier]);
        } catch (Exception $e) {
            $pdo->rollBack();
            http_response_code(500);
            echo json_encode(['succes' => false, 'message' => 'Erreur lors de la création.']);
        }
        break;

    case 'PUT':
        verifierRole(['delegue']);
        if (!$id) { http_response_code(400); echo json_encode(['succes' => false, 'message' => 'ID manquant.']); exit(); }
        $pdo   = obtenirConnexion();
        $corps = json_decode(file_get_contents('php://input'), true);
        $check = $pdo->prepare("SELECT statut FROM cahiers_texte WHERE id = :id");
        $check->execute([':id' => $id]);
        $cahier = $check->fetch();
        if (!$cahier || $cahier['statut'] !== 'brouillon') {
            http_response_code(403); echo json_encode(['succes' => false, 'message' => 'Impossible de modifier un cahier déjà signé.']); exit();
        }
        $pdo->prepare("UPDATE cahiers_texte SET titre_cours = :titre, contenu_json = :contenu, niveau_avancement = :niveau, observations = :obs WHERE id = :id")
            ->execute([':titre' => $corps['titre_cours'] ?? '', ':contenu' => json_encode($corps['contenu_json'] ?? []), ':niveau' => $corps['niveau_avancement'] ?? '', ':obs' => $corps['observations'] ?? '', ':id' => $id]);
        echo json_encode(['succes' => true, 'message' => 'Cahier modifié avec succès.']);
        break;

    default:
        http_response_code(405);
        echo json_encode(['succes' => false, 'message' => 'Méthode non autorisée.']);
}
