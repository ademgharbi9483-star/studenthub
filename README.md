<div align="center">

# 🎓 StudentHub

**Plateforme web de gestion universitaire, développée avec Vue.js 3**

Étudiants · Cours · Notes · Absences · Emploi du temps · Annonces, avec un espace administrateur et un espace étudiant.

![Vue.js](https://img.shields.io/badge/Vue.js-3-42b883?logo=vuedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-f7df1e?logo=javascript&logoColor=black)
![CSS](https://img.shields.io/badge/CSS-responsive-1572b6?logo=css3&logoColor=white)
![Déploiement](https://img.shields.io/badge/déployé%20sur-GitHub%20Pages-222?logo=github)

### [🌍 Voir la démo en ligne](https://ademgharbi9483-star.github.io/studenthub/)

![Tableau de bord de StudentHub](docs/captures/tableau-de-bord.png)

</div>

---

## Sommaire

- [À propos](#à-propos)
- [Démo et comptes de test](#démo-et-comptes-de-test)
- [Fonctionnalités](#fonctionnalités)
- [Captures d'écran](#captures-décran)
- [Technologies](#technologies)
- [Notions Vue.js mises en pratique](#notions-vuejs-mises-en-pratique)
- [Architecture du projet](#architecture-du-projet)
- [Installation](#installation)
- [Déploiement](#déploiement)
- [Limites et évolutions](#limites-et-évolutions)
- [Auteur](#auteur)

## À propos

StudentHub est une application **frontend** qui centralise la vie d'un établissement universitaire : la scolarité gère les étudiants, les cours, les notes, les absences, l'emploi du temps et les annonces, et chaque étudiant consulte son propre espace.

Le projet a été construit **progressivement**, en suivant les travaux pratiques du cours *Framework Vue.js* (Licence 3 Informatique). Chaque TP a apporté de nouvelles notions, appliquées directement à l'application.

## Démo et comptes de test

👉 **https://ademgharbi9483-star.github.io/studenthub/**

| Rôle | Email | Mot de passe | Accès |
|---|---|---|---|
| Administrateur | `admin@studenthub.tn` | `admin123` | Toute la gestion + page Utilisateurs |
| Étudiant | `etudiant@studenthub.tn` | `etudiant123` | Son espace personnel (Ahmed Ben Ali, L3) |

> Les données sont enregistrées dans le navigateur (localStorage). Chaque visiteur part des données d'exemple, et ses modifications ne sont visibles que sur son appareil.

## Fonctionnalités

### 🔐 Connexion et rôles
- Page de connexion, inscription d'un compte étudiant, déconnexion, session conservée au rechargement
- Deux rôles : **administrateur** (gestion complète) et **étudiant** (consultation de ses propres données)
- Page **Utilisateurs** (admin) : création de comptes administrateur ou étudiant, liaison d'un compte à sa fiche étudiant, protection du dernier administrateur

### 🧑‍💼 Espace administrateur
| Module | Ce qu'on peut faire |
|---|---|
| **Tableau de bord** | Statistiques (total, admis, ajournés, moyenne générale), raccourcis, derniers étudiants, annonces, séances du jour |
| **Étudiants** | Ajouter, modifier, supprimer, rechercher, filtrer par niveau et statut, fiche détaillée avec relevé de notes |
| **Cours** | Catalogue des matières (code, enseignant, niveau, crédits, coefficient, **pourcentages DS / TP / Examen**), nombre d'inscrits, moyenne du cours |
| **Notes** | Saisie des notes de **DS, TP et Examen** pour chaque matière, **note finale calculée automatiquement**, mentions, statistiques (moyenne, min/max, taux de réussite), classement général |
| **Absences** | Signalement, justification, récapitulatif par étudiant, **avertissement à 3 absences non justifiées** |
| **Emploi du temps** | Grille de la semaine par niveau, ajout de séances avec **détection des conflits** (créneau et salle) |
| **Annonces** | Publication, filtre par type, suppression |

### 🎓 Espace étudiant
- **Mon espace** : moyenne, statut, rang dans la promotion, absences, relevé de notes, cours du jour, dernières annonces
- **Mes notes**, **Mes absences**, **Mon emploi du temps** : uniquement ses propres données
- Les autres étudiants et leurs résultats ne sont jamais visibles

### ✨ Expérience utilisateur
- **Calcul automatique des résultats** :
  - note finale d'une matière = DS × % + TP × % + Examen × % (par défaut 20 / 20 / 60, ou 30 / 70 pour une matière sans TP) ;
  - moyenne générale = moyenne des notes finales, pondérée par les coefficients ;
  - tout se met à jour partout dès qu'une note change
- Fenêtre de confirmation avant chaque suppression, et notifications après chaque action
- **Thème clair / sombre** mémorisé, indicateur en ligne / hors ligne
- **Responsive** : ordinateur, tablette et téléphone
- Suppressions en cascade (un cours supprimé emporte ses notes, absences et séances)

## Captures d'écran

| Gestion des étudiants | Saisie des notes |
|---|---|
| ![Gestion des étudiants](docs/captures/etudiants.png) | ![Notes et classement](docs/captures/notes.png) |

| Emploi du temps | Espace étudiant |
|---|---|
| ![Emploi du temps](docs/captures/emploi-du-temps.png) | ![Espace étudiant](docs/captures/espace-etudiant.png) |

| Thème sombre | Connexion |
|---|---|
| ![Thème sombre](docs/captures/theme-sombre.png) | ![Page de connexion](docs/captures/connexion.png) |

<p align="center">
  <img src="docs/captures/mobile.png" alt="Version mobile" width="300"><br>
  <em>Version mobile</em>
</p>

## Technologies

- **[Vue.js 3](https://vuejs.org/)** : Composition API avec `<script setup>`
- **[Vite](https://vite.dev/)** : serveur de développement et build
- **JavaScript** (sans TypeScript) et **CSS** (variables CSS pour les thèmes, grid et flexbox pour le responsive)
- **localStorage** pour la persistance des données
- **GitHub Actions** + **GitHub Pages** pour le déploiement automatique

Aucune bibliothèque externe : pas de Vue Router, de Pinia ni de framework CSS. Tout est fait avec Vue et du CSS.

## Notions Vue.js mises en pratique

| TP | Notions | Où dans le projet |
|---|---|---|
| **TP1** · Installation | `create-vue`, structure d'un projet, composants `.vue`, `<script setup>`, interpolation `{{ }}`, build | Toute l'application |
| **TP2** · Liaison des données | `ref()`, `v-if` / `v-else`, `v-show`, `v-for` + `:key`, composants Header / Footer | Navigation, listes, badges, bannière |
| **TP3** · Communication | `defineProps`, `defineEmits`, `provide` / `inject`, `v-model`, `computed` | Module étudiants (Form → List → Item), statistiques, thème |
| **TP4** · Concepts avancés | `computed` vs `watch` / `watchEffect`, `reactive`, directive `v-focus`, `onMounted` / `onUnmounted`, slots | Persistance, filtres, titre de l'onglet, état du réseau, composant `Panel` |

## Architecture du projet

```
src/
├── App.vue                    # Composant racine : données, rôles, navigation, provide/inject
├── main.js                    # Point d'entrée
├── assets/main.css            # Variables de couleurs (thèmes) et styles communs
├── data/
│   ├── donneesInitiales.js    # Données d'exemple (étudiants, cours, notes, absences, séances, annonces)
│   ├── stockage.js            # listeSauvegardee() : ref + watch + localStorage
│   ├── utilisateurs.js        # Comptes de démonstration, validation des comptes
│   └── resultats.js           # Note finale (DS / TP / Examen) et mentions
└── components/
    ├── auth/                  # Page de connexion et d'inscription
    ├── layout/                # Sidebar, Header, Footer, sélecteur de thème
    ├── commun/                # Panel (slots), ConfirmDialog, Notifications
    ├── dashboard/             # Tableau de bord administrateur
    ├── espace/                # Espace étudiant, relevé de notes
    ├── etudiants/             # StudentForm, StudentList, StudentItem, StudentStats, StudentCard
    ├── cours/  notes/  absences/  emploi/  annonces/
    ├── utilisateurs/          # Gestion des comptes (admin)
    └── profil/                # Profil et paramètres
```

**Flux des données :** `App.vue` possède toutes les données. Il les transmet aux composants avec des **props** ou avec `provide('donnees')`. Les composants demandent un changement avec des **événements** (`emit`) ou des **fonctions d'action** fournies par `provide('actions')`. Ces fonctions vérifient le rôle avant toute modification.

## Installation

**Prérequis :** [Node.js](https://nodejs.org/) 22.18+ ou 24.12+, et npm.

```bash
# 1. Cloner le dépôt
git clone https://github.com/ademgharbi9483-star/studenthub.git
cd studenthub

# 2. Installer les dépendances
npm install

# 3. Lancer le serveur de développement
npm run dev
```

Ouvrir ensuite **http://localhost:5173/studenthub/**

```bash
# Construire la version de production (dossier dist/)
npm run build

# Prévisualiser la version de production
npm run preview
```

## Déploiement

Chaque `git push` sur la branche `main` lance le workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Il installe les dépendances, construit le projet (`npm run build`) et publie le dossier `dist/` sur GitHub Pages.

Le site étant servi depuis `/studenthub/`, l'option `base: '/studenthub/'` est définie dans [`vite.config.js`](vite.config.js).

## Limites et évolutions

StudentHub est un projet **frontend uniquement** :

- ⚠️ L'authentification est une **simulation** : les comptes et les mots de passe sont stockés dans le navigateur. Ce n'est pas une sécurité réelle.
- Les données sont propres à chaque navigateur et ne sont pas partagées entre utilisateurs.

**Évolutions prévues :**
- [ ] **Vue Router** : une URL par page et des routes protégées selon le rôle (prochain TP)
- [ ] **Backend + base de données** (ex. Node.js/Express ou Supabase) : vraie authentification, mots de passe chiffrés, données partagées
- [ ] **Pinia** pour la gestion d'état
- [ ] Graphiques sur le tableau de bord, export PDF du relevé de notes
- [ ] Tests unitaires avec Vitest

## Auteur

Projet réalisé par **[ademgharbi9483-star](https://github.com/ademgharbi9483-star)**, étudiant en Licence 3 Informatique, dans le cadre du cours *Framework Vue.js*.

⭐ Si le projet vous plaît, n'hésitez pas à laisser une étoile sur le dépôt.
