<?php
/**
 * EduSchedule Pro — ISGE / RST 2025-2026
 * Fichier : backend/api/vacations.php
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
            $req = $pdo->prepare("SELECT v.*, e.nom, e.prenom, e.matricule FROM vacations v JOIN enseignants e ON v.id_enseignant = e.id WHERE v.id = :id");
            $req->execute([':id' => $id]);
            $vacation = $req->fetch();
            if (!$vacation) { http_response_code(404); echo json_encode(['succes' => false, 'message' => 'Vacation introuvable.']); exit(); }
            $reqL = $pdo->prepare("SELECT vl.*, cr.jour, cr.heure_debut, cr.heure_fin, m.libelle as matiere FROM vacation_lignes vl JOIN creneaux cr ON vl.id_creneau = cr.id JOIN matieres m ON cr.id_matiere = m.id WHERE vl.id_vacation = :id");
            $reqL->execute([':id' => $id]);
            $vacation['lignes'] = $reqL->fetchAll();
            $reqV = $pdo->prepare("SELECT val.*, u.nom_affichage FROM validations val JOIN utilisateurs u ON val.id_validateur = u.id WHERE val.id_vacation = :id ORDER BY val.date_validation");
            $reqV->execute([':id' => $id]);
            $vacation['validations'] = $reqV->fetchAll();
            echo json_encode(['succes' => true, 'data' => $vacation]);
        } else {
            $id_enseignant = $_GET['id_enseignant'] ?? null;
            $mois  = $_GET['mois'] ?? null;
            $annee = $_GET['annee'] ?? null;
            $sql = "SELECT v.*, e.nom, e.prenom FROM vacations v JOIN enseignants e ON v.id_enseignant = e.id WHERE 1=1";
            $params = [];
            if ($id_enseignant) { $sql .= " AND v.id_enseignant = :ens"; $params[':ens'] = $id_enseignant; }
            if ($mois)          { $sql .= " AND v.mois = :mois";         $params[':mois'] = $mois; }
            if ($annee)         { $sql .= " AND v.annee = :annee";       $params[':annee'] = $annee; }
            $sql .= " ORDER BY v.annee DESC, v.mois DESC";
            $req = $pdo->prepare($sql);
            $req->execute($params);
            echo json_encode(['succes' => true, 'data' => $req->fetchAll()]);
        }
        break;

    case 'POST':
        $utilisateur = verifierJWT();
        $pdo  = obtenirConnexion();
        $corps = json_decode(file_get_contents('php://input'), true);

        // Valider (surveillant)
        if ($action === 'valider' && $id) {
            verifierRole(['surveillant']);
            $visa = $corps['visa_base64'] ?? '';
            $commentaire = $corps['commentaire'] ?? '';
            $pdo->prepare("UPDATE vacations SET statut = 'validee_surveillant' WHERE id = :id")->execute([':id' => $id]);
            $pdo->prepare("INSERT INTO validations (id_vacation, id_validateur, role_validateur, visa_base64, commentaire) VALUES (:vac, :val, 'surveillant', :visa, :comm)")
                ->execute([':vac' => $id, ':val' => $utilisateur['id'], ':visa' => $visa, ':comm' => $commentaire]);
            echo json_encode(['succes' => true, 'message' => 'Vacation validée par le surveillant.']);
            exit();
        }

        // Approuver (comptable)
        if ($action === 'approuver' && $id) {
            verifierRole(['comptable']);
            $commentaire = $corps['commentaire'] ?? '';
            $pdo->prepare("UPDATE vacations SET statut = 'approuvee_comptable' WHERE id = :id")->execute([':id' => $id]);
            $pdo->prepare("INSERT INTO validations (id_vacation, id_validateur, role_validateur, commentaire) VALUES (:vac, :val, 'comptable', :comm)")
                ->execute([':vac' => $id, ':val' => $utilisateur['id'], ':comm' => $commentaire]);
            echo json_encode(['succes' => true, 'message' => 'Vacation approuvée par le comptable.']);
            exit();
        }

        // Générer une fiche de vacation
        if ($action === 'generer') {
            verifierRole(['administrateur', 'comptable']);
            $id_enseignant = intval($corps['id_enseignant'] ?? 0);
            $mois  = intval($corps['mois'] ?? date('n'));
            $annee = intval($corps['annee'] ?? date('Y'));

            if (!$id_enseignant) { http_response_code(400); echo json_encode(['succes' => false, 'message' => 'Enseignant obligatoire.']); exit(); }

            // Récupérer les séances clôturées du mois
            $reqS = $pdo->prepare("SELECT ct.id, ct.heure_fin_reelle, cr.heure_debut, cr.id as id_creneau, e.taux_horaire FROM cahiers_texte ct JOIN creneaux cr ON ct.id_creneau = cr.id JOIN enseignants e ON cr.id_enseignant = e.id WHERE cr.id_enseignant = :ens AND ct.statut = 'cloture' AND MONTH(ct.date_creation) = :mois AND YEAR(ct.date_creation) = :annee");
            $reqS->execute([':ens' => $id_enseignant, ':mois' => $mois, ':annee' => $annee]);
            $seances = $reqS->fetchAll();

            if (empty($seances)) { http_response_code(400); echo json_encode(['succes' => false, 'message' => 'Aucune séance clôturée pour cette période.']); exit(); }

            $montant_brut = 0;
            $lignes = [];
            foreach ($seances as $s) {
                $debut = strtotime($s['heure_debut']);
                $fin   = strtotime($s['heure_fin_reelle']);
                $duree = ($fin - $debut) / 3600;
                $montant = round($duree * $s['taux_horaire'], 2);
                $montant_brut += $montant;
                $lignes[] = ['id_creneau' => $s['id_creneau'], 'duree' => $duree, 'taux' => $s['taux_horaire'], 'montant' => $montant];
            }

            $montant_net = $montant_brut;

            $pdo->beginTransaction();
            try {
                $req = $pdo->prepare("INSERT INTO vacations (id_enseignant, mois, annee, montant_brut, montant_net) VALUES (:ens, :mois, :annee, :brut, :net)");
                $req->execute([':ens' => $id_enseignant, ':mois' => $mois, ':annee' => $annee, ':brut' => $montant_brut, ':net' => $montant_net]);
                $id_vacation = $pdo->lastInsertId();
                foreach ($lignes as $l) {
                    $pdo->prepare("INSERT INTO vacation_lignes (id_vacation, id_creneau, duree_heures, taux_horaire, montant) VALUES (:vac, :cr, :duree, :taux, :montant)")
                        ->execute([':vac' => $id_vacation, ':cr' => $l['id_creneau'], ':duree' => $l['duree'], ':taux' => $l['taux'], ':montant' => $l['montant']]);
                }
                $pdo->commit();
                http_response_code(201);
                echo json_encode(['succes' => true, 'message' => 'Fiche de vacation générée.', 'id' => $id_vacation, 'montant_brut' => $montant_brut, 'montant_net' => $montant_net]);
            } catch (Exception $e) {
                $pdo->rollBack();
                http_response_code(500);
                echo json_encode(['succes' => false, 'message' => 'Erreur lors de la génération.']);
            }
            exit();
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['succes' => false, 'message' => 'Méthode non autorisée.']);
}
