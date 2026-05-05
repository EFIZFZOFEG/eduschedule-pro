<?php
/**
 * EduSchedule Pro — ISGE / RST 2025-2026
 * Fichier : backend/api/emploi_temps.php
 * Auteur  : Faouazia
 */
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/connexion.php';
require_once __DIR__ . '/../middleware/auth_middleware.php';

$methode = $_SERVER['REQUEST_METHOD'];
$id      = $_GET['id'] ?? null;
$action  = $_GET['action'] ?? null;

// Fonction pour charger les créneaux d'un emploi du temps
function chargerCreneaux($pdo, $id_et) {
    $req = $pdo->prepare(
        "SELECT cr.*, m.libelle as matiere, e.nom, e.prenom, s.libelle as salle
         FROM creneaux cr
         JOIN matieres m ON cr.id_matiere = m.id
         JOIN enseignants e ON cr.id_enseignant = e.id
         JOIN salles s ON cr.id_salle = s.id
         WHERE cr.id_emploi_temps = :id
         ORDER BY FIELD(cr.jour,'Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'), cr.heure_debut"
    );
    $req->execute([':id' => $id_et]);
    return $req->fetchAll();
}

switch ($methode) {
    case 'GET':
        verifierJWT();
        $pdo = obtenirConnexion();

        if ($id) {
            // Détail d'un planning spécifique avec ses créneaux
            $req = $pdo->prepare(
                "SELECT et.*, c.libelle as classe_libelle
                 FROM emploi_temps et
                 JOIN classes c ON et.id_classe = c.id
                 WHERE et.id = :id"
            );
            $req->execute([':id' => $id]);
            $et = $req->fetch();
            if (!$et) {
                http_response_code(404);
                echo json_encode(['succes' => false, 'message' => 'Emploi du temps introuvable.']);
                exit();
            }
            $et['creneaux'] = chargerCreneaux($pdo, $id);
            echo json_encode(['succes' => true, 'data' => $et]);

        } else {
            // Liste des plannings avec filtre
            $id_classe = $_GET['id_classe'] ?? null;
            $semaine   = $_GET['semaine'] ?? null;
            $sql = "SELECT et.*, c.libelle as classe_libelle FROM emploi_temps et JOIN classes c ON et.id_classe = c.id WHERE 1=1";
            $params = [];
            if ($id_classe) { $sql .= " AND et.id_classe = :id_classe"; $params[':id_classe'] = $id_classe; }
            if ($semaine)   { $sql .= " AND et.semaine_debut = :semaine"; $params[':semaine'] = $semaine; }
            $sql .= " ORDER BY et.semaine_debut DESC";
            $req = $pdo->prepare($sql);
            $req->execute($params);
            $plannings = $req->fetchAll();

            // Charger les créneaux pour chaque planning
            foreach ($plannings as &$p) {
                $p['creneaux'] = chargerCreneaux($pdo, $p['id']);
            }

            echo json_encode(['succes' => true, 'data' => $plannings]);
        }
        break;

    case 'POST':
        verifierRole(['administrateur']);
        $pdo   = obtenirConnexion();
        $corps = json_decode(file_get_contents('php://input'), true);

        if ($action === 'publier' && $id) {
            $pdo->prepare("UPDATE emploi_temps SET statut_publication = 'publie' WHERE id = :id")->execute([':id' => $id]);
            echo json_encode(['succes' => true, 'message' => 'Emploi du temps publié.']);
            exit();
        }

        $id_classe     = intval($corps['id_classe'] ?? 0);
        $semaine_debut = trim($corps['semaine_debut'] ?? '');
        $creneaux      = $corps['creneaux'] ?? [];
        $utilisateur   = verifierJWT();

        if (!$id_classe || empty($semaine_debut)) {
            http_response_code(400);
            echo json_encode(['succes' => false, 'message' => 'Classe et semaine obligatoires.']);
            exit();
        }

        $pdo->beginTransaction();
        try {
            $req = $pdo->prepare(
                "INSERT INTO emploi_temps (id_classe, semaine_debut, statut_publication, cree_par)
                 VALUES (:id_classe, :semaine, 'publie', :cree_par)"
            );
            $req->execute([':id_classe' => $id_classe, ':semaine' => $semaine_debut, ':cree_par' => $utilisateur['id']]);
            $id_et = $pdo->lastInsertId();

            foreach ($creneaux as $c) {
                if (empty($c['id_matiere']) || empty($c['id_enseignant']) || empty($c['id_salle'])) continue;
                $token  = bin2hex(random_bytes(32));
                $expire = date('Y-m-d H:i:s', strtotime($semaine_debut . ' ' . ($c['heure_fin'] ?? '23:59') . ' +15 minutes'));
                $req2 = $pdo->prepare(
                    "INSERT INTO creneaux (id_emploi_temps, id_matiere, id_enseignant, id_salle, jour, heure_debut, heure_fin, qr_token, qr_expire)
                     VALUES (:et, :mat, :ens, :salle, :jour, :debut, :fin, :token, :expire)"
                );
                $req2->execute([
                    ':et'    => $id_et,
                    ':mat'   => $c['id_matiere'],
                    ':ens'   => $c['id_enseignant'],
                    ':salle' => $c['id_salle'],
                    ':jour'  => $c['jour'],
                    ':debut' => $c['heure_debut'] . ':00',
                    ':fin'   => $c['heure_fin'] . ':00',
                    ':token' => $token,
                    ':expire'=> $expire,
                ]);
            }
            $pdo->commit();
            http_response_code(201);
            echo json_encode(['succes' => true, 'message' => 'Emploi du temps créé avec succès.', 'id' => $id_et]);
        } catch (Exception $e) {
            $pdo->rollBack();
            http_response_code(500);
            echo json_encode(['succes' => false, 'message' => 'Erreur : ' . $e->getMessage()]);
        }
        break;

    case 'PUT':
        verifierRole(['administrateur']);
        if (!$id) { http_response_code(400); echo json_encode(['succes' => false, 'message' => 'ID manquant.']); exit(); }
        $pdo = obtenirConnexion();
        $pdo->prepare("UPDATE emploi_temps SET statut_publication = 'publie' WHERE id = :id")->execute([':id' => $id]);
        echo json_encode(['succes' => true, 'message' => 'Publié avec succès.']);
        break;

    case 'DELETE':
        verifierRole(['administrateur']);
        if (!$id) { http_response_code(400); echo json_encode(['succes' => false, 'message' => 'ID manquant.']); exit(); }
        $pdo = obtenirConnexion();
        $pdo->prepare("DELETE FROM emploi_temps WHERE id = :id")->execute([':id' => $id]);
        echo json_encode(['succes' => true, 'message' => 'Supprimé.']);
        break;

    default:
        http_response_code(405);
        echo json_encode(['succes' => false, 'message' => 'Méthode non autorisée.']);
}
