<?php
/**
 * EduSchedule Pro — Export PDF (SANS Composer)
 * GET /api/export_pdf.php?type=vacation&id=1
 * GET /api/export_pdf.php?type=cahier&id=1
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/connexion.php';

//verifierJWT();

$type = $_GET['type'] ?? '';
$id = intval($_GET['id'] ?? 0);
$pdo = obtenirConnexion();

if (!$id) {
    http_response_code(400);
    echo "<h1>Erreur : ID manquant</h1>";
    exit();
}

$html = '';
$titre_page = 'Document';

switch ($type) {
    case 'vacation':
        $req = $pdo->prepare(
            "SELECT v.*, e.nom, e.prenom, e.matricule, e.specialite, e.taux_horaire, e.statut
             FROM vacations v 
             JOIN enseignants e ON v.id_enseignant = e.id 
             WHERE v.id = :id"
        );
        $req->execute([':id' => $id]);
        $v = $req->fetch();

        if (!$v) {
            http_response_code(404);
            echo "<h1>Vacation non trouvee</h1>";
            exit();
        }

        $reqL = $pdo->prepare(
            "SELECT vl.*, cr.jour, cr.heure_debut, cr.heure_fin, m.libelle as matiere, c.libelle as classe
             FROM vacation_lignes vl
             JOIN creneaux cr ON vl.id_creneau = cr.id
             JOIN matieres m ON cr.id_matiere = m.id
             JOIN emploi_temps et ON cr.id_emploi_temps = et.id
             JOIN classes c ON et.id_classe = c.id
             WHERE vl.id_vacation = :id"
        );
        $reqL->execute([':id' => $id]);
        $lignes = $reqL->fetchAll();

        $mois_noms = ['', 'Janvier', 'Fevrier', 'Mars', 'Avril', 'Mai', 'Juin', 
                      'Juillet', 'Aout', 'Septembre', 'Octobre', 'Novembre', 'Decembre'];

        $lignes_html = '';
        foreach ($lignes as $l) {
            $lignes_html .= "<tr>
                <td>{$l['jour']}</td>
                <td>{$l['heure_debut']} - {$l['heure_fin']}</td>
                <td>{$l['matiere']}</td>
                <td>{$l['classe']}</td>
                <td>{$l['duree_heures']}h</td>
                <td>{$l['taux']} FCFA</td>
                <td><strong>{$l['montant']} FCFA</strong></td>
            </tr>";
        }

        $titre_page = "Fiche de Vacation - {$v['nom']} {$v['prenom']}";

        $html = "<!DOCTYPE html>
<html lang='fr'>
<head>
<meta charset='UTF-8'>
<title>{$titre_page}</title>
<style>
@page { size: A4; margin: 15mm; }
* { box-sizing: border-box; }
body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 30px; color: #333; line-height: 1.5; background: #fff; }
.entete { text-align: center; border-bottom: 3px solid #1a5c1a; padding-bottom: 15px; margin-bottom: 25px; }
.entete h1 { color: #1a5c1a; font-size: 1.6rem; letter-spacing: 2px; text-transform: uppercase; margin: 0 0 8px 0; }
.entete p { color: #666; font-size: 0.85rem; margin: 3px 0; }
.infos { display: flex; justify-content: space-between; margin-bottom: 25px; gap: 15px; }
.info-bloc { background: #f9f9f9; padding: 15px 18px; border-left: 4px solid #1a5c1a; flex: 1; }
.info-bloc label { font-size: 0.7rem; letter-spacing: 1px; text-transform: uppercase; color: #888; display: block; margin-bottom: 5px; font-weight: 600; }
.info-bloc strong { font-size: 1rem; color: #1a5c1a; }
.info-bloc small { color: #666; font-size: 0.8rem; display: block; margin-top: 3px; }
table { width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 0.85rem; }
th { background: #1a5c1a; color: #fff; padding: 10px 8px; text-align: left; font-weight: 600; }
td { padding: 10px 8px; border-bottom: 1px solid #eee; }
tr:nth-child(even) { background: #f9f9f9; }
.total { background: #1a5c1a; color: #fff; padding: 18px 20px; text-align: right; font-size: 0.95rem; margin-bottom: 35px; border-radius: 4px; }
.total strong { font-size: 1.15rem; }
.signatures { display: flex; justify-content: space-between; margin-top: 50px; gap: 20px; }
.sig-bloc { flex: 1; text-align: center; font-size: 0.85rem; color: #555; }
.sig-bloc .ligne { border-top: 1px solid #333; margin-top: 60px; padding-top: 10px; }
.pied { text-align: center; margin-top: 50px; font-size: 0.75rem; color: #999; border-top: 1px solid #eee; padding-top: 15px; }
.btn-print { display: none; }
@media print { .btn-print { display: none !important; } }
@media screen { 
    .btn-print { display: inline-block !important; background: #1a5c1a; color: #fff; border: none; padding: 12px 30px; font-size: 1rem; border-radius: 5px; cursor: pointer; margin: 20px auto; }
    .btn-print:hover { background: #144a14; }
}
</style>
</head>
<body>
<div class='entete'>
    <h1>Fiche de Vacation</h1>
    <p>INSTITUT SUPERIEUR DE GENIE ELECTRIQUE — ISGE-BF</p>
    <p>Reseaux & Systemes de Telecommunications — {$v['annee']}</p>
</div>
<div class='infos'>
    <div class='info-bloc'>
        <label>Enseignant</label>
        <strong>{$v['nom']} {$v['prenom']}</strong>
        <small>Matricule : {$v['matricule']}</small>
        <small>Specialite : {$v['specialite']}</small>
    </div>
    <div class='info-bloc'>
        <label>Periode</label>
        <strong>{$mois_noms[$v['mois']]} {$v['annee']}</strong>
        <small>Taux horaire : {$v['taux_horaire']} FCFA/h</small>
        <small>Statut : {$v['statut']}</small>
    </div>
</div>
<table>
    <thead>
        <tr>
            <th>Date</th><th>Horaire</th><th>Matiere</th><th>Classe</th><th>Duree</th><th>Taux</th><th>Montant</th>
        </tr>
    </thead>
    <tbody>{$lignes_html}</tbody>
</table>
<div class='total'>
    MONTANT BRUT : {$v['montant_brut']} FCFA &nbsp;|&nbsp; 
    RETENUES : {$v['retenues']} FCFA &nbsp;|&nbsp; 
    <strong>MONTANT NET A PAYER : {$v['montant_net']} FCFA</strong>
</div>
<div class='signatures'>
    <div class='sig-bloc'><div class='ligne'>Signature de l'Enseignant</div></div>
    <div class='sig-bloc'><div class='ligne'>Visa du Surveillant General</div></div>
    <div class='sig-bloc'><div class='ligne'>Validation Comptable</div></div>
</div>
<div class='pied'>ISGE-BF &copy; {$v['annee']} — Document genere par EduSchedule Pro</div>

<div style='text-align:center; margin-top:30px;'>
    <button class='btn-print' onclick='window.print()'>🖨️ Imprimer / Enregistrer en PDF</button>
</div>
</body>
</html>";
        break;

    case 'cahier':
        $req = $pdo->prepare(
            "SELECT ct.*, cr.jour, cr.heure_debut, cr.heure_fin,
                    m.libelle as matiere, e.nom, e.prenom, c.libelle as classe
             FROM cahiers_texte ct
             JOIN creneaux cr ON ct.id_creneau = cr.id
             JOIN matieres m ON cr.id_matiere = m.id
             JOIN enseignants e ON cr.id_enseignant = e.id
             JOIN emploi_temps et ON cr.id_emploi_temps = et.id
             JOIN classes c ON et.id_classe = c.id
             WHERE ct.id = :id"
        );
        $req->execute([':id' => $id]);
        $cahier = $req->fetch();

        if (!$cahier) {
            http_response_code(404);
            echo "<h1>Cahier non trouve</h1>";
            exit();
        }

        $contenu = json_decode($cahier['contenu_json'], true);

        $points_html = '';
        foreach (($contenu['points'] ?? []) as $p) {
            $points_html .= "<li>{$p}</li>";
        }

        $reqT = $pdo->prepare("SELECT * FROM travaux_demandes WHERE id_cahier = :id");
        $reqT->execute([':id' => $id]);
        $travaux = $reqT->fetchAll();

        $travaux_html = '';
        foreach ($travaux as $t) {
            $travaux_html .= "<tr><td>{$t['type']}</td><td>{$t['description']}</td><td>{$t['date_limite']}</td></tr>";
        }

        $titre_page = "Cahier de Texte - {$cahier['classe']}";

        $html = "<!DOCTYPE html>
<html lang='fr'>
<head>
<meta charset='UTF-8'>
<title>{$titre_page}</title>
<style>
@page { size: A4; margin: 15mm; }
* { box-sizing: border-box; }
body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 30px; color: #333; line-height: 1.5; background: #fff; }
.entete { text-align: center; border-bottom: 3px solid #1a5c1a; padding-bottom: 15px; margin-bottom: 25px; }
.entete h1 { color: #1a5c1a; font-size: 1.5rem; letter-spacing: 2px; text-transform: uppercase; margin: 0 0 8px 0; }
.entete p { color: #666; font-size: 0.85rem; margin: 3px 0; }
.grille { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 20px; }
.champ { background: #f9f9f9; padding: 12px 15px; border-left: 3px solid #1a5c1a; flex: 1 1 45%; min-width: 200px; }
.champ label { font-size: 0.65rem; letter-spacing: 1px; text-transform: uppercase; color: #888; display: block; margin-bottom: 4px; font-weight: 600; }
.champ strong { color: #1a5c1a; font-size: 0.95rem; }
.section { margin-bottom: 20px; }
.section h3 { font-size: 0.8rem; letter-spacing: 2px; text-transform: uppercase; color: #1a5c1a; border-bottom: 1px solid #eee; padding-bottom: 6px; margin-bottom: 12px; }
ul { margin: 10px 0; padding-left: 25px; }
li { margin-bottom: 6px; font-size: 0.9rem; }
table { width: 100%; border-collapse: collapse; font-size: 0.85rem; margin-top: 10px; }
th { background: #1a5c1a; color: #fff; padding: 10px 12px; text-align: left; }
td { padding: 10px 12px; border-bottom: 1px solid #eee; }
.signatures { display: flex; justify-content: space-between; margin-top: 50px; gap: 30px; }
.sig-bloc { flex: 1; text-align: center; font-size: 0.85rem; color: #555; }
.sig-bloc .ligne { border-top: 1px solid #333; margin-top: 60px; padding-top: 10px; }
.pied { text-align: center; margin-top: 40px; font-size: 0.75rem; color: #999; border-top: 1px solid #eee; padding-top: 15px; }
.btn-print { display: none; }
@media print { .btn-print { display: none !important; } body { padding: 0; } }
@media screen { 
    .btn-print { display: inline-block !important; background: #1a5c1a; color: #fff; border: none; padding: 12px 30px; font-size: 1rem; border-radius: 5px; cursor: pointer; margin: 20px auto; }
    .btn-print:hover { background: #144a14; }
}
</style>
</head>
<body>
<div class='entete'>
    <h1>Cahier de Texte Numerique</h1>
    <p>INSTITUT SUPERIEUR DE GENIE ELECTRIQUE — ISGE-BF</p>
</div>
<div class='grille'>
    <div class='champ'><label>Classe</label><strong>{$cahier['classe']}</strong></div>
    <div class='champ'><label>Matiere</label><strong>{$cahier['matiere']}</strong></div>
    <div class='champ'><label>Enseignant</label><strong>{$cahier['nom']} {$cahier['prenom']}</strong></div>
    <div class='champ'><label>Date & Horaire</label><strong>{$cahier['jour']} | {$cahier['heure_debut']} - {$cahier['heure_fin']}</strong></div>
    <div class='champ'><label>Titre du cours</label><strong>{$cahier['titre_cours']}</strong></div>
    <div class='champ'><label>Avancement</label><strong>{$cahier['niveau_avancement']}</strong></div>
</div>
<div class='section'>
    <h3>Points vus dans le cours</h3>
    <ul>{$points_html}</ul>
</div>" .
        (!empty($travaux_html) ? "
<div class='section'>
    <h3>Travaux demandes</h3>
    <table>
        <thead><tr><th>Type</th><th>Description</th><th>Date limite</th></tr></thead>
        <tbody>{$travaux_html}</tbody>
    </table>
</div>" : "") .
        (!empty($cahier['observations']) ? "<div class='section'><h3>Observations</h3><p>{$cahier['observations']}</p></div>" : "") .
        "<div class='signatures'>
    <div class='sig-bloc'><div class='ligne'>Signature du Delegue</div></div>
    <div class='sig-bloc'><div class='ligne'>Signature de l'Enseignant</div></div>
</div>
<div class='pied'>ISGE-BF — EduSchedule Pro — Statut : {$cahier['statut']} | Genere le " . date('d/m/Y') . "</div>

<div style='text-align:center; margin-top:30px;'>
    <button class='btn-print' onclick='window.print()'>🖨️ Imprimer / Enregistrer en PDF</button>
</div>
</body>
</html>";
        break;

    default:
        http_response_code(400);
        echo "<h1>Type de document inconnu</h1>";
        exit();
}

header('Content-Type: text/html; charset=utf-8');
echo $html;
