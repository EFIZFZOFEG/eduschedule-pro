<?php
/**
 * EduSchedule Pro — ISGE / RST 2025-2026
 * Fichier : backend/middleware/auth_middleware.php
 * Rôle    : Génération et vérification des tokens JWT
 * Auteur  : Faouazia
 */

require_once __DIR__ . '/../config/config.php';

function base64url_encode($donnee) {
    return rtrim(strtr(base64_encode($donnee), '+/', '-_'), '=');
}

function base64url_decode($donnee) {
    return base64_decode(strtr($donnee, '-_', '+/'));
}

/**
 * Génère un token JWT pour l'utilisateur connecté
 */
function genererJWT($utilisateur) {
    $entete  = base64url_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $payload = base64url_encode(json_encode([
        'id'    => $utilisateur['id'],
        'email' => $utilisateur['email'],
        'role'  => $utilisateur['role'],
        'nom'   => $utilisateur['nom_affichage'],
        'iat'   => time(),
        'exp'   => time() + JWT_DUREE_VALIDITE
    ]));
    $signature = base64url_encode(
        hash_hmac('sha256', "$entete.$payload", JWT_CLE_SECRETE, true)
    );
    return "$entete.$payload.$signature";
}

/**
 * Vérifie le token JWT dans le header Authorization
 * Retourne les données utilisateur si valide
 */
function verifierJWT() {
    $entetes = getallheaders();

    if (!isset($entetes['Authorization'])) {
        http_response_code(401);
        echo json_encode(['succes' => false, 'message' => 'Accès refusé : token manquant.']);
        exit();
    }

    $token   = str_replace('Bearer ', '', $entetes['Authorization']);
    $parties = explode('.', $token);

    if (count($parties) !== 3) {
        http_response_code(401);
        echo json_encode(['succes' => false, 'message' => 'Token invalide.']);
        exit();
    }

    [$entete, $payload, $signature] = $parties;

    $signatureAttendue = base64url_encode(
        hash_hmac('sha256', "$entete.$payload", JWT_CLE_SECRETE, true)
    );

    if ($signature !== $signatureAttendue) {
        http_response_code(401);
        echo json_encode(['succes' => false, 'message' => 'Token falsifié ou corrompu.']);
        exit();
    }

    $donnees = json_decode(base64url_decode($payload), true);

    if ($donnees['exp'] < time()) {
        http_response_code(401);
        echo json_encode(['succes' => false, 'message' => 'Session expirée. Veuillez vous reconnecter.']);
        exit();
    }

    return $donnees;
}

/**
 * Vérifie le rôle de l'utilisateur connecté
 * @param array $roles_autorises Ex: ['administrateur', 'surveillant']
 */
function verifierRole($roles_autorises) {
    $utilisateur = verifierJWT();
    if (!in_array($utilisateur['role'], $roles_autorises)) {
        http_response_code(403);
        echo json_encode(['succes' => false, 'message' => 'Accès interdit : droits insuffisants.']);
        exit();
    }
    return $utilisateur;
}
