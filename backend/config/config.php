<?php
/**
 * EduSchedule Pro — ISGE / RST 2025-2026
 * Fichier : backend/config/config.php
 * Rôle    : Paramètres généraux de l'application
 * Auteur  : Faouazia
 */

// Clé secrète JWT — ne jamais la partager
define('JWT_CLE_SECRETE',       'ISGE_RST_EduSchedule_2025_CleSecrete_@#!');

// Durée de validité du token JWT : 1 heure
define('JWT_DUREE_VALIDITE',    3600);

// Tolérance pointage QR-Code en minutes (±15 min)
define('QR_TOLERANCE_MINUTES',  15);

// Délai avant alerte retard enseignant
define('ALERTE_RETARD_MINUTES', 30);

// URL de base du backend
define('URL_BASE', 'http://localhost/eduschedule_pro/backend');

// Autoriser les requêtes depuis React (port 3000)
header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

// Gérer les requêtes de pré-vérification CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}
