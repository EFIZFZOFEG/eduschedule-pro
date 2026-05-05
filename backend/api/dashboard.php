<?php
/**
 * EduSchedule Pro — ISGE / RST 2025-2026
 * Fichier : backend/api/dashboard.php
 * Auteur  : Evance
 */
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/connexion.php';
require_once __DIR__ . '/../middleware/auth_middleware.php';

$utilisateur = verifierJWT();
$pdo = obtenirConnexion();
$role = $utilisateur['role'];

$stats = [];

if ($role === 'administrateur') {
    $stats['total_classes']     = $pdo->query("SELECT COUNT(*) FROM classes")->fetchColumn();
    $stats['total_enseignants'] = $pdo->query("SELECT COUNT(*) FROM enseignants WHERE actif = 1")->fetchColumn();
    $stats['seances_aujourdhui'] = $pdo->query("SELECT COUNT(*) FROM creneaux WHERE statut IN ('planifie','en_cours')")->fetchColumn();
    $stats['cahiers_non_signes'] = $pdo->query("SELECT COUNT(*) FROM cahiers_texte WHERE statut = 'brouillon'")->fetchColumn();
    $stats['vacations_en_attente'] = $pdo->query("SELECT COUNT(*) FROM vacations WHERE statut = 'generee'")->fetchColumn();
    $stats['pointages_retard']   = $pdo->query("SELECT COUNT(*) FROM pointages WHERE statut = 'retard' AND DATE(heure_pointage_reelle) = CURDATE()")->fetchColumn();
}

if ($role === 'enseignant') {
    $id_ens = $utilisateur['id_lien'] ?? $utilisateur['id'];
    $stats['mes_seances_semaine'] = $pdo->prepare("SELECT COUNT(*) FROM creneaux WHERE id_enseignant = :id");
    $stats['mes_seances_semaine']->execute([':id' => $id_ens]);
    $stats['mes_seances_semaine'] = $stats['mes_seances_semaine']->fetchColumn();
    $reqV = $pdo->prepare("SELECT * FROM vacations WHERE id_enseignant = :id ORDER BY annee DESC, mois DESC LIMIT 3");
    $reqV->execute([':id' => $id_ens]);
    $stats['mes_vacations'] = $reqV->fetchAll();
}

if ($role === 'delegue') {
    $stats['cahiers_a_remplir'] = $pdo->query("SELECT COUNT(*) FROM creneaux WHERE statut = 'en_cours'")->fetchColumn();
    $stats['cahiers_signes']    = $pdo->query("SELECT COUNT(*) FROM cahiers_texte WHERE statut = 'cloture'")->fetchColumn();
}

echo json_encode(['succes' => true, 'role' => $role, 'data' => $stats]);
