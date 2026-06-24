-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : mer. 24 juin 2026 à 12:49
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `eduschedule_pro`
--

-- --------------------------------------------------------

--
-- Structure de la table `cahiers_texte`
--

CREATE TABLE `cahiers_texte` (
  `id` int(11) NOT NULL,
  `id_creneau` int(11) NOT NULL,
  `id_delegue` int(11) NOT NULL,
  `titre_cours` varchar(200) NOT NULL,
  `contenu_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`contenu_json`)),
  `niveau_avancement` varchar(100) DEFAULT NULL,
  `heure_fin_reelle` time DEFAULT NULL,
  `observations` text DEFAULT NULL,
  `statut` enum('brouillon','signe_delegue','cloture') DEFAULT 'brouillon',
  `date_creation` timestamp NOT NULL DEFAULT current_timestamp(),
  `date_modification` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `cahiers_texte`
--

INSERT INTO `cahiers_texte` (`id`, `id_creneau`, `id_delegue`, `titre_cours`, `contenu_json`, `niveau_avancement`, `heure_fin_reelle`, `observations`, `statut`, `date_creation`, `date_modification`) VALUES
(1, 1, 7, 'Introduction à la Communication Professionnelle en Anglais', '{\"points\": [\"Vocabulaire technique télécoms\", \"Présentation orale en anglais\", \"Exercices de compréhension écrite\"]}', 'Chapitre 1 sur 6 — 17%', '10:00:00', 'Bonne participation des étudiants', 'cloture', '2026-06-09 13:33:58', '2026-06-09 13:33:58');

-- --------------------------------------------------------

--
-- Structure de la table `classes`
--

CREATE TABLE `classes` (
  `id` int(11) NOT NULL,
  `code` varchar(20) NOT NULL,
  `libelle` varchar(100) NOT NULL,
  `niveau` varchar(50) NOT NULL,
  `effectif` int(11) DEFAULT 0,
  `annee_academique` varchar(20) NOT NULL DEFAULT '2025-2026',
  `date_creation` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `classes`
--

INSERT INTO `classes` (`id`, `code`, `libelle`, `niveau`, `effectif`, `annee_academique`, `date_creation`) VALUES
(1, 'RST-L1-A', 'Licence 1 RST Groupe A', 'Licence 1', 42, '2025-2026', '2026-06-09 13:33:58'),
(2, 'RST-L2-A', 'Licence 2 RST Groupe A', 'Licence 2', 38, '2025-2026', '2026-06-09 13:33:58'),
(3, 'RST-L3-A', 'Licence 3 RST Groupe A', 'Licence 3', 30, '2025-2026', '2026-06-09 13:33:58'),
(4, 'RST-M1-A', 'Master 1 RST', 'Master 1', 22, '2025-2026', '2026-06-09 13:33:58'),
(5, 'RST-M2-A', 'Master 2 RST', 'Master 2', 18, '2025-2026', '2026-06-09 13:33:58');

-- --------------------------------------------------------

--
-- Structure de la table `creneaux`
--

CREATE TABLE `creneaux` (
  `id` int(11) NOT NULL,
  `id_emploi_temps` int(11) NOT NULL,
  `id_matiere` int(11) NOT NULL,
  `id_enseignant` int(11) NOT NULL,
  `id_salle` int(11) NOT NULL,
  `jour` enum('Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi') NOT NULL,
  `heure_debut` time NOT NULL,
  `heure_fin` time NOT NULL,
  `qr_token` varchar(512) DEFAULT NULL,
  `qr_expire` datetime DEFAULT NULL,
  `qr_utilise` tinyint(1) DEFAULT 0,
  `statut` enum('planifie','en_cours','termine','annule') DEFAULT 'planifie',
  `date_creation` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `creneaux`
--

INSERT INTO `creneaux` (`id`, `id_emploi_temps`, `id_matiere`, `id_enseignant`, `id_salle`, `jour`, `heure_debut`, `heure_fin`, `qr_token`, `qr_expire`, `qr_utilise`, `statut`, `date_creation`) VALUES
(1, 1, 1, 4, 2, 'Lundi', '08:00:00', '10:00:00', 'TOKEN_ANG_L1_LUN_DEMO', '2026-12-31 23:59:00', 1, 'termine', '2026-06-09 13:33:58'),
(2, 1, 3, 1, 1, 'Lundi', '10:00:00', '12:00:00', 'TOKEN_RES_L1_LUN_DEMO', '2026-12-31 23:59:00', 0, 'planifie', '2026-06-09 13:33:58'),
(3, 1, 5, 2, 4, 'Mardi', '08:00:00', '10:00:00', 'TOKEN_WEB_L1_MAR_DEMO', '2026-12-31 23:59:00', 0, 'planifie', '2026-06-09 13:33:58'),
(4, 1, 4, 6, 4, 'Mardi', '10:00:00', '12:00:00', 'TOKEN_JAV_L1_MAR_DEMO', '2026-12-31 23:59:00', 0, 'planifie', '2026-06-09 13:33:58'),
(5, 1, 6, 3, 2, 'Mercredi', '08:00:00', '10:00:00', 'TOKEN_SIG_L1_MER_DEMO', '2026-12-31 23:59:00', 0, 'planifie', '2026-06-09 13:33:58'),
(6, 1, 2, 5, 2, 'Jeudi', '08:00:00', '10:00:00', 'TOKEN_DRT_L1_JEU_DEMO', '2026-12-31 23:59:00', 0, 'planifie', '2026-06-09 13:33:58'),
(7, 1, 3, 1, 1, 'Vendredi', '14:00:00', '16:00:00', 'TOKEN_RES_L1_VEN_DEMO', '2026-12-31 23:59:00', 0, 'planifie', '2026-06-09 13:33:58'),
(8, 2, 3, 1, 1, 'Lundi', '14:00:00', '16:00:00', 'TOKEN_RES_L2_LUN_DEMO', '2026-12-31 23:59:00', 0, 'planifie', '2026-06-09 13:33:58'),
(9, 2, 5, 2, 4, 'Mercredi', '10:00:00', '12:00:00', 'TOKEN_WEB_L2_MER_DEMO', '2026-12-31 23:59:00', 0, 'planifie', '2026-06-09 13:33:58'),
(10, 2, 6, 3, 2, 'Vendredi', '08:00:00', '10:00:00', 'TOKEN_SIG_L2_VEN_DEMO', '2026-12-31 23:59:00', 0, 'planifie', '2026-06-09 13:33:58');

-- --------------------------------------------------------

--
-- Structure de la table `emploi_temps`
--

CREATE TABLE `emploi_temps` (
  `id` int(11) NOT NULL,
  `id_classe` int(11) NOT NULL,
  `semaine_debut` date NOT NULL,
  `statut_publication` enum('brouillon','publie','archive') DEFAULT 'brouillon',
  `cree_par` int(11) NOT NULL,
  `observations` text DEFAULT NULL,
  `date_creation` timestamp NOT NULL DEFAULT current_timestamp(),
  `date_modification` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `emploi_temps`
--

INSERT INTO `emploi_temps` (`id`, `id_classe`, `semaine_debut`, `statut_publication`, `cree_par`, `observations`, `date_creation`, `date_modification`) VALUES
(1, 1, '2026-04-21', 'publie', 1, NULL, '2026-06-09 13:33:58', '2026-06-09 13:33:58'),
(2, 2, '2026-04-21', 'publie', 1, NULL, '2026-06-09 13:33:58', '2026-06-09 13:33:58');

-- --------------------------------------------------------

--
-- Structure de la table `enseignants`
--

CREATE TABLE `enseignants` (
  `id` int(11) NOT NULL,
  `matricule` varchar(30) NOT NULL,
  `nom` varchar(80) NOT NULL,
  `prenom` varchar(80) NOT NULL,
  `email` varchar(150) NOT NULL,
  `telephone` varchar(20) DEFAULT NULL,
  `specialite` varchar(100) DEFAULT NULL,
  `statut` enum('vacataire','permanent') NOT NULL DEFAULT 'vacataire',
  `taux_horaire` decimal(10,2) NOT NULL DEFAULT 0.00,
  `date_recrutement` date DEFAULT NULL,
  `actif` tinyint(1) DEFAULT 1,
  `date_creation` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `enseignants`
--

INSERT INTO `enseignants` (`id`, `matricule`, `nom`, `prenom`, `email`, `telephone`, `specialite`, `statut`, `taux_horaire`, `date_recrutement`, `actif`, `date_creation`) VALUES
(1, 'ISGE-ENS-001', 'OUEDRAOGO', 'Adama', 'a.ouedraogo@isge.edu', '+22670112233', 'Réseaux et Télécommunications', 'permanent', 8500.00, '2018-09-01', 1, '2026-06-09 13:33:58'),
(2, 'ISGE-ENS-002', 'TRAORE', 'Fatoumata', 'f.traore@isge.edu', '+22671223344', 'Développement Web et Logiciel', 'permanent', 8500.00, '2019-01-15', 1, '2026-06-09 13:33:58'),
(3, 'ISGE-ENS-003', 'KABORE', 'Issouf', 'i.kabore@isge.edu', '+22672334455', 'Traitement du Signal', 'vacataire', 6000.00, '2021-10-01', 1, '2026-06-09 13:33:58'),
(4, 'ISGE-ENS-004', 'SAWADOGO', 'Mariam', 'm.sawadogo@isge.edu', '+22673445566', 'Anglais et Communication', 'vacataire', 5000.00, '2022-02-01', 1, '2026-06-09 13:33:58'),
(5, 'ISGE-ENS-005', 'ZONGO', 'Lassane', 'l.zongo@isge.edu', '+22674556677', 'Droit et Réglementation', 'vacataire', 5500.00, '2020-09-01', 1, '2026-06-09 13:33:58'),
(6, 'ISGE-ENS-006', 'COMPAORE', 'Serge', 's.compaore@isge.edu', '+22675667788', 'Programmation Java et Mobile', 'permanent', 8500.00, '2017-09-01', 1, '2026-06-09 13:33:58'),
(7, 'ISGE-ENS-007', 'DIABATE', 'Aminata', 'a.diabate@isge.edu', '+22676778899', 'Systèmes et Administration', 'vacataire', 6000.00, '2023-01-10', 1, '2026-06-09 13:33:58');

-- --------------------------------------------------------

--
-- Structure de la table `logs_activite`
--

CREATE TABLE `logs_activite` (
  `id` int(11) NOT NULL,
  `id_utilisateur` int(11) DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `details_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`details_json`)),
  `ip` varchar(50) DEFAULT NULL,
  `date_heure` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `logs_activite`
--

INSERT INTO `logs_activite` (`id`, `id_utilisateur`, `action`, `details_json`, `ip`, `date_heure`) VALUES
(1, 1, 'LOGIN', '{\"email\":\"admin@isge.edu\"}', '::1', '2026-06-10 08:50:45');

-- --------------------------------------------------------

--
-- Structure de la table `matieres`
--

CREATE TABLE `matieres` (
  `id` int(11) NOT NULL,
  `code` varchar(20) NOT NULL,
  `libelle` varchar(100) NOT NULL,
  `volume_horaire_total` int(11) NOT NULL DEFAULT 30,
  `coefficient` int(11) DEFAULT 1,
  `type_matiere` enum('cours','td','tp') DEFAULT 'cours',
  `date_creation` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `matieres`
--

INSERT INTO `matieres` (`id`, `code`, `libelle`, `volume_horaire_total`, `coefficient`, `type_matiere`, `date_creation`) VALUES
(1, 'ANG101', 'Anglais Technique', 30, 1, 'cours', '2026-06-09 13:33:58'),
(2, 'DRT201', 'Droit des Télécommunications', 20, 1, 'cours', '2026-06-09 13:33:58'),
(3, 'RES301', 'Réseaux Mobiles et Sans Fil', 45, 3, 'cours', '2026-06-09 13:33:58'),
(4, 'PRG401', 'Programmation Java', 40, 3, 'tp', '2026-06-09 13:33:58'),
(5, 'WEB501', 'Développement Web', 40, 3, 'tp', '2026-06-09 13:33:58'),
(6, 'SIG601', 'Traitement du Signal', 35, 3, 'cours', '2026-06-09 13:33:58'),
(7, 'ADM701', 'Administration Réseaux', 30, 2, 'td', '2026-06-09 13:33:58'),
(8, 'SYS801', 'Systèmes d exploitation', 30, 2, 'tp', '2026-06-09 13:33:58');

-- --------------------------------------------------------

--
-- Structure de la table `pointages`
--

CREATE TABLE `pointages` (
  `id` int(11) NOT NULL,
  `id_creneau` int(11) NOT NULL,
  `id_enseignant` int(11) NOT NULL,
  `heure_pointage_reelle` datetime NOT NULL,
  `ip_source` varchar(50) DEFAULT NULL,
  `token_utilise` varchar(512) DEFAULT NULL,
  `statut` enum('valide','retard','invalide') NOT NULL DEFAULT 'valide',
  `commentaire` varchar(255) DEFAULT NULL,
  `date_creation` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `pointages`
--

INSERT INTO `pointages` (`id`, `id_creneau`, `id_enseignant`, `heure_pointage_reelle`, `ip_source`, `token_utilise`, `statut`, `commentaire`, `date_creation`) VALUES
(1, 1, 4, '2026-04-21 08:05:00', '127.0.0.1', 'TOKEN_ANG_L1_LUN_DEMO', 'valide', 'Pointage dans les temps', '2026-06-09 13:33:58');

-- --------------------------------------------------------

--
-- Structure de la table `salles`
--

CREATE TABLE `salles` (
  `id` int(11) NOT NULL,
  `code` varchar(20) NOT NULL,
  `libelle` varchar(100) NOT NULL,
  `capacite` int(11) NOT NULL DEFAULT 30,
  `batiment` varchar(50) DEFAULT NULL,
  `equipements` text DEFAULT NULL,
  `disponible` tinyint(1) DEFAULT 1,
  `date_creation` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `salles`
--

INSERT INTO `salles` (`id`, `code`, `libelle`, `capacite`, `batiment`, `equipements`, `disponible`, `date_creation`) VALUES
(1, 'SALLE-A01', 'Amphi A', 120, 'Bâtiment Principal', 'Projecteur, Micro, Climatisation', 1, '2026-06-09 13:33:58'),
(2, 'SALLE-B01', 'Salle B01', 50, 'Bâtiment B', 'Tableau blanc, Projecteur', 1, '2026-06-09 13:33:58'),
(3, 'SALLE-B02', 'Salle B02', 50, 'Bâtiment B', 'Tableau blanc, Climatisation', 1, '2026-06-09 13:33:58'),
(4, 'LABO-INFO', 'Laboratoire Informatique', 30, 'Bâtiment C', '30 PC, Réseau local, Projecteur', 1, '2026-06-09 13:33:58'),
(5, 'SALLE-C01', 'Salle C01', 40, 'Bâtiment C', 'Tableau blanc, Ventilateur', 1, '2026-06-09 13:33:58');

-- --------------------------------------------------------

--
-- Structure de la table `signatures`
--

CREATE TABLE `signatures` (
  `id` int(11) NOT NULL,
  `id_cahier` int(11) NOT NULL,
  `type_signataire` enum('delegue','enseignant') NOT NULL,
  `id_utilisateur` int(11) NOT NULL,
  `signature_base64` longtext NOT NULL,
  `horodatage` datetime NOT NULL,
  `ip_source` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `signatures`
--

INSERT INTO `signatures` (`id`, `id_cahier`, `type_signataire`, `id_utilisateur`, `signature_base64`, `horodatage`, `ip_source`) VALUES
(1, 1, 'delegue', 7, 'data:image/png;base64,SIGNATURE_DEMO_DELEGUE', '2026-04-21 10:05:00', NULL),
(2, 1, 'enseignant', 5, 'data:image/png;base64,SIGNATURE_DEMO_ENSEIGNANT', '2026-04-21 10:10:00', NULL);

-- --------------------------------------------------------

--
-- Structure de la table `travaux_demandes`
--

CREATE TABLE `travaux_demandes` (
  `id` int(11) NOT NULL,
  `id_cahier` int(11) NOT NULL,
  `description` text NOT NULL,
  `date_limite` date DEFAULT NULL,
  `type` enum('devoir','exercice','projet','expose','autre') DEFAULT 'devoir',
  `date_creation` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `utilisateurs`
--

CREATE TABLE `utilisateurs` (
  `id` int(11) NOT NULL,
  `email` varchar(150) NOT NULL,
  `mot_de_passe_hash` varchar(255) NOT NULL,
  `role` enum('administrateur','enseignant','delegue','surveillant','comptable','etudiant') NOT NULL,
  `id_lien` int(11) DEFAULT NULL,
  `nom_affichage` varchar(150) DEFAULT NULL,
  `token_reset` varchar(255) DEFAULT NULL,
  `token_expire` datetime DEFAULT NULL,
  `actif` tinyint(1) DEFAULT 1,
  `derniere_connexion` datetime DEFAULT NULL,
  `date_creation` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `utilisateurs`
--

INSERT INTO `utilisateurs` (`id`, `email`, `mot_de_passe_hash`, `role`, `id_lien`, `nom_affichage`, `token_reset`, `token_expire`, `actif`, `derniere_connexion`, `date_creation`) VALUES
(1, 'admin@isge.edu', '$2y$10$FDZYE8bX/H3RDevMkGcLUu9Li9RnOzXf4JYcMTspXTwbLHYRqYsou', 'administrateur', NULL, 'Administrateur ISGE', NULL, NULL, 1, '2026-06-10 08:50:45', '2026-06-09 13:33:58'),
(2, 'a.ouedraogo@isge.edu', '$2y$10$FDZYE8bX/H3RDevMkGcLUu9Li9RnOzXf4JYcMTspXTwbLHYRqYsou', 'enseignant', 1, 'OUEDRAOGO Adama', NULL, NULL, 1, NULL, '2026-06-09 13:33:58'),
(3, 'f.traore@isge.edu', '$2y$10$FDZYE8bX/H3RDevMkGcLUu9Li9RnOzXf4JYcMTspXTwbLHYRqYsou', 'enseignant', 2, 'TRAORE Fatoumata', NULL, NULL, 1, NULL, '2026-06-09 13:33:58'),
(4, 'i.kabore@isge.edu', '$2y$10$FDZYE8bX/H3RDevMkGcLUu9Li9RnOzXf4JYcMTspXTwbLHYRqYsou', 'enseignant', 3, 'KABORE Issouf', NULL, NULL, 1, NULL, '2026-06-09 13:33:58'),
(5, 'm.sawadogo@isge.edu', '$2y$10$FDZYE8bX/H3RDevMkGcLUu9Li9RnOzXf4JYcMTspXTwbLHYRqYsou', 'enseignant', 4, 'SAWADOGO Mariam', NULL, NULL, 1, NULL, '2026-06-09 13:33:58'),
(6, 'l.zongo@isge.edu', '$2y$10$FDZYE8bX/H3RDevMkGcLUu9Li9RnOzXf4JYcMTspXTwbLHYRqYsou', 'enseignant', 5, 'ZONGO Lassane', NULL, NULL, 1, NULL, '2026-06-09 13:33:58'),
(7, 'delegue.rst.l1@isge.edu', '$2y$10$FDZYE8bX/H3RDevMkGcLUu9Li9RnOzXf4JYcMTspXTwbLHYRqYsou', 'delegue', NULL, 'Kone Aminata (Deleguee L1)', NULL, NULL, 1, NULL, '2026-06-09 13:33:58'),
(8, 'surveillant@isge.edu', '$2y$10$FDZYE8bX/H3RDevMkGcLUu9Li9RnOzXf4JYcMTspXTwbLHYRqYsou', 'surveillant', NULL, 'Surveillant General ISGE', NULL, NULL, 1, NULL, '2026-06-09 13:33:58'),
(9, 'comptable@isge.edu', '$2y$10$FDZYE8bX/H3RDevMkGcLUu9Li9RnOzXf4JYcMTspXTwbLHYRqYsou', 'comptable', NULL, 'Responsable Comptable ISGE', NULL, NULL, 1, NULL, '2026-06-09 13:33:58'),
(10, 'etudiant@isge.edu', '$2y$10$FDZYE8bX/H3RDevMkGcLUu9Li9RnOzXf4JYcMTspXTwbLHYRqYsou', 'etudiant', NULL, 'Etudiant RST L1', NULL, NULL, 1, NULL, '2026-06-09 13:33:58');

-- --------------------------------------------------------

--
-- Structure de la table `vacations`
--

CREATE TABLE `vacations` (
  `id` int(11) NOT NULL,
  `id_enseignant` int(11) NOT NULL,
  `mois` tinyint(4) NOT NULL,
  `annee` year(4) NOT NULL,
  `montant_brut` decimal(12,2) DEFAULT 0.00,
  `retenues` decimal(12,2) DEFAULT 0.00,
  `montant_net` decimal(12,2) DEFAULT 0.00,
  `statut` enum('generee','signee_enseignant','validee_surveillant','approuvee_comptable','payee') DEFAULT 'generee',
  `date_generation` datetime DEFAULT current_timestamp(),
  `date_paiement` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `vacations`
--

INSERT INTO `vacations` (`id`, `id_enseignant`, `mois`, `annee`, `montant_brut`, `retenues`, `montant_net`, `statut`, `date_generation`, `date_paiement`) VALUES
(1, 4, 4, '2026', 10000.00, 0.00, 10000.00, 'generee', '2026-06-09 13:33:58', NULL);

-- --------------------------------------------------------

--
-- Structure de la table `vacation_lignes`
--

CREATE TABLE `vacation_lignes` (
  `id` int(11) NOT NULL,
  `id_vacation` int(11) NOT NULL,
  `id_creneau` int(11) NOT NULL,
  `duree_heures` decimal(5,2) NOT NULL,
  `taux_horaire` decimal(10,2) NOT NULL,
  `montant` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `vacation_lignes`
--

INSERT INTO `vacation_lignes` (`id`, `id_vacation`, `id_creneau`, `duree_heures`, `taux_horaire`, `montant`) VALUES
(1, 1, 1, 2.00, 5000.00, 10000.00);

-- --------------------------------------------------------

--
-- Structure de la table `validations`
--

CREATE TABLE `validations` (
  `id` int(11) NOT NULL,
  `id_vacation` int(11) NOT NULL,
  `id_validateur` int(11) NOT NULL,
  `role_validateur` enum('enseignant','surveillant','comptable') NOT NULL,
  `visa_base64` longtext DEFAULT NULL,
  `date_validation` datetime NOT NULL DEFAULT current_timestamp(),
  `commentaire` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `cahiers_texte`
--
ALTER TABLE `cahiers_texte`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `id_creneau` (`id_creneau`),
  ADD KEY `id_delegue` (`id_delegue`);

--
-- Index pour la table `classes`
--
ALTER TABLE `classes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Index pour la table `creneaux`
--
ALTER TABLE `creneaux`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `qr_token` (`qr_token`),
  ADD KEY `id_emploi_temps` (`id_emploi_temps`),
  ADD KEY `id_matiere` (`id_matiere`),
  ADD KEY `id_enseignant` (`id_enseignant`),
  ADD KEY `id_salle` (`id_salle`);

--
-- Index pour la table `emploi_temps`
--
ALTER TABLE `emploi_temps`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_classe` (`id_classe`),
  ADD KEY `cree_par` (`cree_par`);

--
-- Index pour la table `enseignants`
--
ALTER TABLE `enseignants`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `matricule` (`matricule`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Index pour la table `logs_activite`
--
ALTER TABLE `logs_activite`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_utilisateur` (`id_utilisateur`);

--
-- Index pour la table `matieres`
--
ALTER TABLE `matieres`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Index pour la table `pointages`
--
ALTER TABLE `pointages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_creneau` (`id_creneau`),
  ADD KEY `id_enseignant` (`id_enseignant`);

--
-- Index pour la table `salles`
--
ALTER TABLE `salles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Index pour la table `signatures`
--
ALTER TABLE `signatures`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_cahier` (`id_cahier`),
  ADD KEY `id_utilisateur` (`id_utilisateur`);

--
-- Index pour la table `travaux_demandes`
--
ALTER TABLE `travaux_demandes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_cahier` (`id_cahier`);

--
-- Index pour la table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Index pour la table `vacations`
--
ALTER TABLE `vacations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unicite_vacation` (`id_enseignant`,`mois`,`annee`);

--
-- Index pour la table `vacation_lignes`
--
ALTER TABLE `vacation_lignes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_vacation` (`id_vacation`),
  ADD KEY `id_creneau` (`id_creneau`);

--
-- Index pour la table `validations`
--
ALTER TABLE `validations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_vacation` (`id_vacation`),
  ADD KEY `id_validateur` (`id_validateur`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `cahiers_texte`
--
ALTER TABLE `cahiers_texte`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `classes`
--
ALTER TABLE `classes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `creneaux`
--
ALTER TABLE `creneaux`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT pour la table `emploi_temps`
--
ALTER TABLE `emploi_temps`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `enseignants`
--
ALTER TABLE `enseignants`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT pour la table `logs_activite`
--
ALTER TABLE `logs_activite`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `matieres`
--
ALTER TABLE `matieres`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT pour la table `pointages`
--
ALTER TABLE `pointages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `salles`
--
ALTER TABLE `salles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `signatures`
--
ALTER TABLE `signatures`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `travaux_demandes`
--
ALTER TABLE `travaux_demandes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT pour la table `vacations`
--
ALTER TABLE `vacations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `vacation_lignes`
--
ALTER TABLE `vacation_lignes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `validations`
--
ALTER TABLE `validations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `cahiers_texte`
--
ALTER TABLE `cahiers_texte`
  ADD CONSTRAINT `cahiers_texte_ibfk_1` FOREIGN KEY (`id_creneau`) REFERENCES `creneaux` (`id`),
  ADD CONSTRAINT `cahiers_texte_ibfk_2` FOREIGN KEY (`id_delegue`) REFERENCES `utilisateurs` (`id`);

--
-- Contraintes pour la table `creneaux`
--
ALTER TABLE `creneaux`
  ADD CONSTRAINT `creneaux_ibfk_1` FOREIGN KEY (`id_emploi_temps`) REFERENCES `emploi_temps` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `creneaux_ibfk_2` FOREIGN KEY (`id_matiere`) REFERENCES `matieres` (`id`),
  ADD CONSTRAINT `creneaux_ibfk_3` FOREIGN KEY (`id_enseignant`) REFERENCES `enseignants` (`id`),
  ADD CONSTRAINT `creneaux_ibfk_4` FOREIGN KEY (`id_salle`) REFERENCES `salles` (`id`);

--
-- Contraintes pour la table `emploi_temps`
--
ALTER TABLE `emploi_temps`
  ADD CONSTRAINT `emploi_temps_ibfk_1` FOREIGN KEY (`id_classe`) REFERENCES `classes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `emploi_temps_ibfk_2` FOREIGN KEY (`cree_par`) REFERENCES `utilisateurs` (`id`);

--
-- Contraintes pour la table `logs_activite`
--
ALTER TABLE `logs_activite`
  ADD CONSTRAINT `logs_activite_ibfk_1` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateurs` (`id`) ON DELETE SET NULL;

--
-- Contraintes pour la table `pointages`
--
ALTER TABLE `pointages`
  ADD CONSTRAINT `pointages_ibfk_1` FOREIGN KEY (`id_creneau`) REFERENCES `creneaux` (`id`),
  ADD CONSTRAINT `pointages_ibfk_2` FOREIGN KEY (`id_enseignant`) REFERENCES `enseignants` (`id`);

--
-- Contraintes pour la table `signatures`
--
ALTER TABLE `signatures`
  ADD CONSTRAINT `signatures_ibfk_1` FOREIGN KEY (`id_cahier`) REFERENCES `cahiers_texte` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `signatures_ibfk_2` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateurs` (`id`);

--
-- Contraintes pour la table `travaux_demandes`
--
ALTER TABLE `travaux_demandes`
  ADD CONSTRAINT `travaux_demandes_ibfk_1` FOREIGN KEY (`id_cahier`) REFERENCES `cahiers_texte` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `vacations`
--
ALTER TABLE `vacations`
  ADD CONSTRAINT `vacations_ibfk_1` FOREIGN KEY (`id_enseignant`) REFERENCES `enseignants` (`id`);

--
-- Contraintes pour la table `vacation_lignes`
--
ALTER TABLE `vacation_lignes`
  ADD CONSTRAINT `vacation_lignes_ibfk_1` FOREIGN KEY (`id_vacation`) REFERENCES `vacations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `vacation_lignes_ibfk_2` FOREIGN KEY (`id_creneau`) REFERENCES `creneaux` (`id`);

--
-- Contraintes pour la table `validations`
--
ALTER TABLE `validations`
  ADD CONSTRAINT `validations_ibfk_1` FOREIGN KEY (`id_vacation`) REFERENCES `vacations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `validations_ibfk_2` FOREIGN KEY (`id_validateur`) REFERENCES `utilisateurs` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
