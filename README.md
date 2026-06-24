# EduSchedule Pro

Système Intégré de Gestion de l'Emploi du Temps et de Suivi Pédagogique des Séances de Cours.

> **Institut Supérieur de Génie Électrique — ISGE-BF**  
> Filière : Réseaux et Systèmes de Télécommunications (RST)  
> Module : Développement Web — Année 2025-2026  
> Groupe : Adyl · Faouazia · Evance  
> Enseignant : Dr Wend-Panga Cédric BÉRÉ

---

## Présentation

EduSchedule Pro est une application web full-stack qui couvre l'intégralité du cycle de vie d'une séance de cours, depuis sa planification jusqu'au paiement de l'enseignant vacataire.

### Les 5 modules

| Module | Fonctionnalité |
|--------|---------------|
| 1 — Emploi du temps | Création et gestion des plannings hebdomadaires par classe |
| 2 — Pointage QR-Code | Validation numérique de la présence de l'enseignant |
| 3 — Cahier de texte | Saisie pédagogique et signatures numériques canvas HTML5 |
| 4 — Fiche de vacation | Calcul automatique et chaîne de validation comptable |
| 5 — Tableau de bord | Statistiques et alertes en temps réel par rôle |

---

## Technologies utilisées

- **Frontend** : React 18, Bootstrap 5, Axios, React Router v6
- **Backend** : PHP 8+, API REST, JWT fait maison
- **Base de données** : MySQL 8
- **Serveur local** : XAMPP ou WAMP
- **Versioning** : Git + GitHub

---

## Prérequis

Installez ces outils avant de commencer :

- [XAMPP](https://www.apachefriends.org) ou [WAMP](https://www.wampserver.com) — Apache + MySQL + PHP
- [Node.js LTS](https://nodejs.org) — pour lancer React
- [Git](https://git-scm.com) — pour le versioning
- [VS Code](https://code.visualstudio.com) — éditeur de code

---

## Installation

### Étape 1 — Cloner le projet

```bash
git clone https://github.com/VOTRE_USERNAME/eduschedule-pro.git
```

Placez le dossier dans :
```
C:\xampp\htdocs\eduschedule_pro\
```

### Étape 2 — Créer la base de données

1. Lancez **XAMPP** ou **WAMP** → démarrez **Apache** et **MySQL**
2. Ouvrez [http://localhost/phpmyadmin](http://localhost/phpmyadmin)
3. Créez une base de données nommée `eduschedule_pro`
4. Cliquez sur l'onglet **SQL**
5. Copiez le contenu du fichier `database/eduschedule_pro_final.sql`
6. Collez et cliquez **Exécuter**

### Étape 3 — Générer les mots de passe

Ouvrez votre navigateur et allez sur :
```
http://localhost/eduschedule_pro/generate_hash.php
```
Copiez la commande SQL affichée, collez-la dans phpMyAdmin → SQL → Exécuter.

### Étape 4 — Lancer React

```bash
cd frontend
npm install
npm start
```

L'application s'ouvre sur [http://localhost:3000](http://localhost:3000)

---

## Démarrage rapide chaque jour

```bash
# 1. Ouvrir XAMPP ou WAMP → démarrer Apache et MySQL
# 2. Ouvrir le terminal dans le dossier frontend
cd C:\xampp\htdocs\eduschedule_pro\frontend
npm start
# 3. Ouvrir http://localhost:3000
```

---

## Comptes de démonstration

Mot de passe pour tous les comptes : **isge2026**

| Email | Rôle |
|-------|------|
| admin@isge.edu | Administrateur |
| a.ouedraogo@isge.edu | Enseignant |
| m.sawadogo@isge.edu | Enseignant |
| delegue.rst.l1@isge.edu | Délégué de classe |
| surveillant@isge.edu | Surveillant général |
| comptable@isge.edu | Responsable comptable |

---

## Structure du projet

```
eduschedule_pro/
├── backend/
│   ├── config/
│   │   ├── connexion.php
│   │   └── config.php
│   ├── middleware/
│   │   └── auth_middleware.php
│   └── api/
│       ├── auth.php
│       ├── classes.php
│       ├── matieres.php
│       ├── enseignants.php
│       ├── salles.php
│       ├── emploi_temps.php
│       ├── qrcode.php
│       ├── pointages.php
│       ├── cahiers.php
│       ├── vacations.php
│       ├── dashboard.php
│       └── export_pdf.php
├── frontend/
│   └── src/
│       ├── context/AuthContext.jsx
│       ├── services/api.js
│       ├── components/Navbar.jsx
│       └── pages/
│           ├── LoginPage.jsx
│           ├── DashboardAdmin.jsx
│           ├── DashboardEnseignant.jsx
│           ├── DashboardDelegue.jsx
│           ├── EmploiTempsPage.jsx
│           ├── NouvelEmploiTemps.jsx
│           ├── CahierTextePage.jsx
│           ├── NouveauCahier.jsx
│           ├── VacationPage.jsx
│           ├── GenererVacation.jsx
│           ├── PointagePage.jsx
│           ├── QRCodePage.jsx
│           ├── GestionEnseignants.jsx
│           └── GestionClasses.jsx
├── database/
│   └── eduschedule_pro_final.sql
├── generate_hash.php
├── .env.example
├── .gitignore
└── README.md
```

---

## Simulation du flux complet

### 1. Connexion Admin
- Email : `admin@isge.edu` / `isge2026`
- Créer un emploi du temps → Emploi du temps → Nouvel emploi du temps
- Générer et imprimer les QR-Codes → QR-Codes séances

### 2. Pointage Enseignant
- Email : `a.ouedraogo@isge.edu` / `isge2026`
- Aller dans Pointage QR → Saisir le code → Valider

### 3. Saisie Délégué
- Email : `delegue.rst.l1@isge.edu` / `isge2026`
- Cahiers de texte → Nouveau cahier → Remplir → Signer

### 4. Clôture Enseignant
- Se reconnecter en tant qu'enseignant
- Cahiers de texte → Saisir heure de fin → Signer → Clôturer

### 5. Validation Surveillant
- Email : `surveillant@isge.edu` / `isge2026`
- Vacations → Sélectionner une fiche → Valider

### 6. Approbation Comptable
- Email : `comptable@isge.edu` / `isge2026`
- Vacations → Sélectionner une fiche → Approuver → PDF

---

## Répartition des tâches

| Membre | Responsabilités |
|--------|----------------|
| **Faouazia** | Base de données, Backend Auth/Planning, APIs classes/enseignants/salles/emploi_temps/QR/pointages |
| **Evance** | Backend Séances/Métier, APIs cahiers/vacations/dashboard/export PDF |
| **Adyl** | Frontend React complet, toutes les pages et composants, routing, design |

---

## Licence

Projet académique — ISGE-BF 2025-2026. Tous droits réservés.
