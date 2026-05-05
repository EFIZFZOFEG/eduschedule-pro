<?php
/**
 * EduSchedule Pro — ISGE / RST 2025-2026
 * Fichier : backend/config/connexion.php
 * Rôle    : Connexion à la base de données MySQL
 * Auteur  : Faouazia
 */

define('DB_HOTE',        'localhost');
define('DB_NOM',         'eduschedule_pro');
define('DB_UTILISATEUR', 'root');
define('DB_MOT_PASSE',   '');
define('DB_CHARSET',     'utf8mb4');

function obtenirConnexion() {
    try {
        $dsn = "mysql:host=" . DB_HOTE . ";dbname=" . DB_NOM . ";charset=" . DB_CHARSET;
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];
        $pdo = new PDO($dsn, DB_UTILISATEUR, DB_MOT_PASSE, $options);
        return $pdo;

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            'succes'  => false,
            'message' => 'Erreur de connexion à la base de données.',
            'detail'  => $e->getMessage()
        ]);
        exit();
    }
}
