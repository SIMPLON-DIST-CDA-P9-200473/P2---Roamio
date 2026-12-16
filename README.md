# 🌍 Roamio

> **Projet P2 — Simplon CDA (promo P9)**

**Roamio** est une application web collaborative qui permet à plusieurs amis de **préparer, organiser et gérer un voyage ensemble** : voyages, participants, programme jour par jour, puis budget et comptes entre amis.

> *Exemple : quatre amis organisent un voyage au Japon. Chacun rejoint le voyage, consulte le programme, ajoute des repas, transports, logements et activités, puis suit les dépenses et qui doit combien à qui.*

**Équipe :** 4 développeurs · **Durée :** 4 semaines (1 semaine de conception + 3 sprints d'une semaine)

---

## Sommaire

- [Documentation](#documentation)
- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Architecture du projet](#architecture-du-projet)
- [Modèle de données](#modèle-de-données)
- [Planning](#planning)
- [Installation](#installation)
- [Workflow Git](#workflow-git)
- [Conventions de nommage](#conventions-de-nommage)
- [Pull Requests](#pull-requests)
- [Équipe](#équipe)

---

## Documentation

| Document | Contenu |
| --- | --- |
| [docs/user-stories/user-stories.md](docs/user-stories/user-stories.md) | Les 47 User Stories, critères d'acceptation, découpage Back / Front et stratégie de tests |
| [docs/api/api.md](docs/api/api.md) | API REST prévisionnelle : 52 endpoints, contrats JSON, codes d'erreur et règles d'intégrité |
| [docs/merise/data-model.md](docs/merise/data-model.md) | MPD PostgreSQL : tables, vues, contraintes et points à arbitrer |
| [docs/planning/planning.md](docs/planning/planning.md) | Rétro-planning des 3 sprints, responsabilités et Definition of Done |
| [docs/conventions/conventions.md](docs/conventions/conventions.md) | Nommage des cartes Trello, branches, commits et Pull Requests |
| [docs/maquettes/wireframes.md](docs/maquettes/wireframes.md) | Les 18 écrans des wireframes V1 et leurs User Stories |
| [docs/design-system/design-system.md](docs/design-system/design-system.md) | Design System : palette, contraste, typographie, espacements et tokens CSS |

---

## Fonctionnalités

47 User Stories réparties en 7 modules. Détail : [User Stories](docs/user-stories/user-stories.md).

### MVP — Must Have

| Module | Ce que l'utilisateur peut faire | Nb US |
| --- | --- | --- |
| 🔐 **AUTH** — Authentification & profil | Créer un compte, se connecter / déconnecter, consulter et modifier son profil, supprimer son compte (anonymisation : « Membre supprimé »). | 6 |
| ✈️ **TRIP** — Voyages | Créer, consulter, modifier, supprimer un voyage (nom, destination, dates, description, devise, budget). Voir la durée et un récapitulatif. | 6 |
| 👥 **MEMBER** — Participants | Inviter un utilisateur existant, accepter / refuser une invitation, voir les membres et leur rôle, retirer un membre, quitter un voyage, transfert automatique de l'organisateur. | 8 |
| 📅 **PLAN** — Planning | Voir les journées du voyage ; ajouter, consulter, modifier, supprimer des **repas, transports, hébergements et activités** ; tri chronologique, filtres par jour et par type. | 10 |

### Should Have — Si le MVP est terminé et stable

| Module | Ce que l'utilisateur peut faire | Nb US |
| --- | --- | --- |
| 💰 **BUDG** — Budget & dépenses | Fixer un budget, saisir et catégoriser des dépenses, voir le dépensé et le restant. | 7 |
| ➗ **SPLIT** — Répartition | Répartir une dépense (parts égales, montants, nombre de parts), voir son solde. | 5 |
| 💸 **SETTLE** — Remboursements | Enregistrer, consulter, corriger ou annuler un remboursement ; voir qui doit combien à qui. | 5 |

US retirées du périmètre : `AUTH-06`, `AUTH-07`, `TRIP-06`, `BUDG-04` (la conversion multidevise n'est pas dans le MVP).

> **Priorité : un MVP cohérent, fonctionnel, sécurisé et maintenable, plutôt que beaucoup de fonctionnalités.**

---

## Stack technique

| Couche | Technologie | Version |
| --- | --- | --- |
| Front-end | React (JavaScript) | `19.3.1` |
| Build frontend | Vite | `8.4.2` |
| Runtime JavaScript | Node.js | `26.15.0` |
| Gestionnaire de paquets | npm | `11.21.3` |
| Back-end | Express (API REST) | `5.3.0` |
| Base de données | PostgreSQL | `19.0` |
| Accès aux données | `pg` (node-postgres), requêtes SQL paramétrées | `8.23.1` |
| Architecture | MVC modulaire + Service + Repository | — |
| Conteneurisation | Docker / Docker Compose | Version locale compatible |
| Tests unitaires | Vitest | `5.1.2` |
| Tests API | Supertest | `7.3.2` |
| Tests React | React Testing Library | `16.3.3` |
| Tests End-to-End | Cypress | `16.5.1` |
| Documentation API | Swagger / OpenAPI ou Postman | À définir |
| Maquettes | Figma | SaaS |
| Gestion de projet | Trello (Kanban) | SaaS |
| Versioning | Git / GitHub | Version locale |

### Versions et compatibilité

Pour garantir un environnement de développement cohérent entre les quatre membres de l'équipe, les versions des technologies sont définies et partagées dans le dépôt GitHub.

**Règles de l'équipe :**

- **Node.js :** utiliser la version `26.15.0`, définie dans le fichier `.nvmrc`.
- **npm :** utiliser la version `11.21.3`.
- **Dépendances Frontend et Backend :** conserver les fichiers `package-lock.json` dans Git.
- **PostgreSQL :** utiliser la version `19.0` avec une image Docker commune.
- **Docker Compose :** centraliser la configuration des services dans `compose.yml`.
- **Tests :** utiliser les mêmes versions des frameworks pour tous les membres de l'équipe.

Les dépendances npm sont installées à partir des fichiers de verrouillage avec :

```bash
npm ci
```

Pour utiliser la version Node.js définie dans le projet :

```bash
nvm install
nvm use
```

**Toute modification d'une version majeure doit être validée par l'équipe avant son intégration dans `develop`.**

---

## Architecture du projet

Roamio repose sur une **architecture MVC modulaire**, avec une séparation entre le Frontend React, l'API REST Express et la base de données PostgreSQL.

Le Backend utilise également des couches **Service** et **Repository** pour séparer les règles métier des requêtes SQL.

### Fonctionnement de l'architecture

```text
Frontend — React
       │
       │ Requêtes HTTP / JSON
       ▼
Backend — Express
       │
       ▼
Routes
       │
       ▼
Controllers
       │
       ▼
Services
       │
       ▼
Repositories — pg
       │
       ▼
PostgreSQL
```

**Responsabilités des couches :**

| Couche | Responsabilité |
| --- | --- |
| View — React | Affichage des pages, composants et interactions utilisateur |
| Routes | Définition des endpoints REST |
| Controllers | Réception des requêtes HTTP et préparation des réponses |
| Services | Règles métier, validations et traitements |
| Repositories | Accès aux données et exécution des requêtes SQL |
| Database | Stockage relationnel PostgreSQL |

### Arborescence principale

```text
P2---Roamio/
├── frontend/
│   ├── public/
│   │   └── images/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── features/
│   │   ├── routes/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── utils/
│   │   ├── constants/
│   │   └── styles/
│   ├── cypress/
│   │   ├── e2e/
│   │   ├── fixtures/
│   │   └── support/
│   ├── tests/
│   ├── cypress.config.js
│   ├── vite.config.js
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── routes/
│   │   ├── middlewares/
│   │   ├── modules/
│   │   ├── utils/
│   │   ├── constants/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── integration/
│   │   └── unit/
│   └── package.json
│
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── scripts/
│
├── docs/
│   ├── cahier-des-charges/
│   ├── user-stories/
│   ├── api/
│   ├── merise/
│   ├── uml/
│   ├── maquettes/
│   ├── design-system/
│   ├── tests/
│   ├── planning/
│   └── conventions/
│
├── .github/
│   └── workflows/
│
├── .env.example
├── .gitignore
├── .nvmrc
├── compose.yml
├── package.json
├── package-lock.json
└── README.md
```

### Organisation des modules

Le Frontend et le Backend sont organisés par fonctionnalités pour faciliter le développement en équipe.

| Module | Frontend | Backend |
| --- | --- | --- |
| AUTH | `features/auth/` | `modules/auth/` et `modules/users/` |
| TRIP | `features/trips/` | `modules/trips/` |
| MEMBER | `features/members/` | `modules/participations/` |
| PLAN | `features/planning/` | `modules/planning/` |
| BUDG | `features/finances/` | `modules/finances/budget/` et `expenses/` |
| SPLIT | `features/finances/sharing/` | `modules/finances/sharing/` |
| SETTLE | `features/finances/settlements/` | `modules/finances/settlements/` |

Le module **PLAN** est subdivisé en quatre fonctionnalités indépendantes :

- `meals/` : gestion des repas.
- `transports/` : gestion des transports.
- `accommodations/` : gestion des hébergements.
- `activities/` : gestion des activités.

### Organisation du développement

L'arborescence est préparée dès l'initialisation du projet, mais **les fichiers sont créés progressivement pendant le développement des User Stories**.

Les dossiers encore vides contiennent temporairement un fichier `.gitkeep` pour permettre leur suivi par Git.

Les modules prioritaires sont **AUTH, TRIP, MEMBER et PLAN**. Les modules financiers seront développés si le MVP est terminé et stable.

---

## Modèle de données

Base relationnelle conçue avec la méthode **MERISE** (MCD → MLD → MPD).

Le modèle présenté comporte **10 tables et 2 vues**.

Détail : [Modèle de données](docs/merise/data-model.md).

| Table / vue | Rôle | Module |
| --- | --- | --- |
| `user` | Comptes utilisateurs (suppression = anonymisation) | AUTH |
| `trip` | Voyages (`trip_duration` calculée) | TRIP |
| `participation` | Lien user ↔ trip : rôle (`organizer` / `member`) et statut d'invitation | MEMBER |
| `meal`, `transport`, `accommodation`, `activity` | Éléments du planning, 4 tables indépendantes liées à `trip` | PLAN |
| `expense` | Dépenses réelles, liées facultativement à un élément du planning | BUDG |
| `expense_sharing` | Parts de chaque participant dans une dépense | SPLIT |
| `settlement` | Remboursements entre participants | SETTLE |
| `v_trip_budget` *(vue)* | Budget, dépensé, restant | BUDG |
| `v_trip_balance` *(vue)* | Solde de chaque participant | SPLIT / SETTLE |

---

## Planning

| Période | Phase | Livrables principaux |
| --- | --- | --- |
| 🟣 **Semaine 1** | Analyse & conception | Cahier des charges, 47 User Stories, Trello, wireframes, MCD / MLD / MPD, API prévisionnelle, conventions |
| 🔵 **Sprint 1** | Socle | Projet React + Express lancé, PostgreSQL connecté, premiers endpoints AUTH / TRIP / MEMBER, Design System |
| 🟢 **Sprint 2** | Fonctionnel | Parcours inscription → connexion → création de voyage → invitation ; premiers écrans du planning |
| 🟠 **Sprint 3** | Livraison | MVP AUTH / TRIP / MEMBER / PLAN intégré et testé, parcours E2E, documentation, démo |

**Répartition :** A → AUTH · L → TRIP · Z → MEMBER · C → Design System puis PLAN.

Détail et Definition of Done : [Planning](docs/planning/planning.md).

---

## Installation

### 1. Prérequis

Avant d'installer Roamio, les outils suivants doivent être disponibles :

| Outil | Version | Utilisation |
| --- | --- | --- |
| Git | Version récente | Cloner le dépôt et gérer les branches |
| nvm | `0.42.0` | Gérer les versions de Node.js |
| Node.js | `26.15.0` | Exécuter le Frontend et le Backend |
| npm | `11.21.3` | Installer les dépendances |
| Docker | Version récente | Exécuter PostgreSQL |
| Docker Compose | Version récente | Gérer le conteneur PostgreSQL |

PostgreSQL n'a pas besoin d'être installé localement : il est exécuté dans un conteneur Docker avec la version `19.0`.

### 2. Cloner le projet

Cloner le dépôt GitHub :

```bash
git clone https://github.com/SIMPLON-DIST-CDA-P9-200473/P2---Roamio.git
```

Accéder au projet :

```bash
cd P2---Roamio
```

### 3. Installer Node.js et npm

Roamio utilise la version de Node.js définie dans le fichier `.nvmrc`.

Installer et activer cette version avec nvm :

```bash
nvm install
nvm use
```

Vérifier la version de Node.js :

```bash
node -v
```

Résultat attendu :

```text
v26.15.0
```

Installer la version npm utilisée par le projet :

```bash
npm install -g npm@11.21.3
```

Vérifier :

```bash
npm -v
```

Résultat attendu :

```text
11.21.3
```

Si `nvm` n'est pas installé, consulter la [documentation officielle](https://github.com/nvm-sh/nvm).

### 4. Installer les dépendances de la racine

Le `package.json` à la racine centralise les commandes du projet (démarrage, tests, build, lint). Il utilise `concurrently` pour lancer le Backend et le Frontend en parallèle.

Depuis la racine du projet :

```bash
npm ci
```

Cette commande installe uniquement les outils de la racine. Les dépendances Frontend et Backend s'installent séparément (étapes 5 et 6).

### 5. Installer les dépendances Frontend

Le Frontend utilise React, Vite et les bibliothèques de tests.

Depuis la racine du projet :

```bash
cd frontend
npm ci
```

Cette commande installe les dépendances définies dans `package.json`, en respectant les versions verrouillées dans `package-lock.json`.

| Technologie | Version |
| --- | --- |
| React | `19.3.1` |
| React DOM | `19.3.1` |
| Vite | `8.4.2` |
| Vitest | `5.1.2` |
| React Testing Library | `16.3.3` |
| Cypress | `16.5.1` |

Vérifier l'installation :

```bash
npm list react react-dom vite
```

Revenir à la racine :

```bash
cd ..
```

### 6. Installer les dépendances Backend

Le Backend utilise Node.js, Express et PostgreSQL via `pg`.

Depuis la racine du projet :

```bash
cd backend
npm ci
```

| Technologie | Version |
| --- | --- |
| Express | `5.3.0` |
| pg | `8.23.1` |
| Vitest | `5.1.2` |
| Supertest | `7.3.2` |

Vérifier l'installation :

```bash
npm list express pg
```

Revenir à la racine :

```bash
cd ..
```

### 7. Configurer les variables d'environnement

Roamio utilise deux fichiers `.env` :

- `.env` à la racine : configuration du conteneur PostgreSQL.
- `backend/.env` : configuration du serveur Express et de la connexion à PostgreSQL.

Ces fichiers sont ignorés par Git et ne doivent pas être envoyés sur GitHub.

**7.1. Configuration Docker**

Depuis la racine du projet :

```bash
cp .env.example .env
```

Le fichier `.env` à la racine doit contenir au minimum :

```dotenv
POSTGRES_USER=roamio
POSTGRES_PASSWORD=change_me
POSTGRES_DB=roamio
```

**7.2. Configuration Backend**

Créer le fichier `backend/.env` :

```bash
cp .env.example backend/.env
```

Adapter son contenu :

```dotenv
PORT=3000

DB_HOST=127.0.0.1
DB_PORT=55432
DB_NAME=roamio
DB_USER=roamio
DB_PASSWORD=change_me
```

**Important :** `DB_PASSWORD` doit correspondre à `POSTGRES_PASSWORD`.

Les valeurs `change_me` sont des exemples destinés au développement local. Chaque développeur peut choisir son propre mot de passe.

> Si un volume PostgreSQL existe déjà, modifier `POSTGRES_PASSWORD` dans `.env` ne change pas automatiquement le mot de passe enregistré dans la base.

### 8. Démarrer PostgreSQL avec Docker

Roamio utilise PostgreSQL `19.0` via Docker Compose.

Depuis la racine du projet :

```bash
docker compose up -d
```

Vérifier son état :

```bash
docker compose ps
```

Le service `roamio-postgres` doit être en état `healthy`.

Vérifier la connexion à PostgreSQL :

```bash
docker compose exec postgres psql -U roamio -d roamio -c "SELECT version();"
```

Résultat attendu : PostgreSQL `19.0`.

**Commandes Docker utiles :**

| Commande | Utilisation |
| --- | --- |
| `docker compose up -d` | Démarrer PostgreSQL |
| `docker compose ps` | Afficher l'état des conteneurs |
| `docker compose logs -f postgres` | Consulter les logs PostgreSQL |
| `docker compose stop` | Arrêter le conteneur sans supprimer les données |
| `docker compose down` | Supprimer le conteneur et le réseau, conserver le volume de données |
| `docker compose up -d --wait` | Démarrer et attendre que PostgreSQL soit prêt |

**Attention :** ne pas utiliser `docker compose down -v` sauf si la suppression des données PostgreSQL est volontaire.

### 9. Démarrer le Backend

Vérifier que PostgreSQL est démarré avant de lancer le serveur Express.

Depuis la racine du projet :

```bash
cd backend
npm run dev
```

Résultat attendu :

```text
PostgreSQL connection successful
Roamio API running on http://localhost:3000
```

L'API est accessible sur http://localhost:3000.

Vérifier le fonctionnement de l'API depuis un autre terminal :

```bash
curl http://localhost:3000/api/health
```

Réponse attendue :

```json
{
  "status": "ok",
  "message": "Roamio API is running"
}
```

### 10. Démarrer le Frontend

Ouvrir un autre terminal.

Depuis la racine du projet :

```bash
cd frontend
npm run dev
```

Résultat attendu :

```text
VITE v8.4.2 ready

Local: http://localhost:5173/
```

Ouvrir l'application :

http://localhost:5173/

**Important :** conserver les terminaux Frontend et Backend ouverts pendant le développement.

### 11. Exécuter les tests

Roamio utilise Vitest, React Testing Library, Supertest et Cypress.

Pour exécuter les tests Backend puis Frontend en une seule commande, depuis la racine :

```bash
npm test
```

**11.1. Tests Frontend**

Depuis `frontend/` :

```bash
npm test
```

Ces tests vérifient les composants React avec Vitest et React Testing Library.

**11.2. Tests Backend**

Depuis `backend/` :

```bash
npm test
```

Ces tests vérifient notamment les endpoints de l'API avec Vitest et Supertest.

**11.3. Tests End-to-End**

Cypress permet de tester les parcours utilisateur dans le navigateur.

Depuis `frontend/`, vérifier l'installation de Cypress :

```bash
npx cypress verify
```

Démarrer le Frontend dans un premier terminal :

```bash
npm run dev
```

Puis lancer les tests E2E dans un deuxième terminal :

```bash
npm run test:e2e
```

Pour exécuter les tests avec Chrome, si le navigateur est installé et reconnu par Cypress :

```bash
npx cypress run --browser chrome
```

### 12. Commandes npm disponibles

**Racine du projet**

| Commande | Description |
| --- | --- |
| `npm run dev` | Démarrer PostgreSQL, puis le Backend et le Frontend en parallèle |
| `npm run dev:backend` | Démarrer uniquement le Backend |
| `npm run dev:frontend` | Démarrer uniquement le Frontend |
| `npm run db:up` | Démarrer PostgreSQL et attendre qu'il soit prêt |
| `npm run db:down` | Arrêter PostgreSQL en conservant les données |
| `npm run db:status` | Afficher l'état du conteneur PostgreSQL |
| `npm test` | Exécuter les tests Backend puis Frontend |
| `npm run test:e2e` | Exécuter les tests Cypress |
| `npm run build` | Générer le build du Frontend |
| `npm run lint` | Vérifier le code Frontend avec ESLint |

**Frontend — `frontend/`**

| Commande | Description |
| --- | --- |
| `npm run dev` | Démarrer le serveur Vite |
| `npm run build` | Générer le build de production |
| `npm run preview` | Prévisualiser le build |
| `npm run lint` | Vérifier le code avec ESLint |
| `npm test` | Exécuter les tests Vitest |
| `npm run test:e2e` | Exécuter les tests Cypress |

**Backend — `backend/`**

| Commande | Description |
| --- | --- |
| `npm run dev` | Démarrer Express avec surveillance des fichiers |
| `npm start` | Démarrer Express sans mode watch |
| `npm test` | Exécuter les tests Vitest / Supertest |

### 13. Vérification finale

Après installation, vérifier les services :

| Service | Adresse | Résultat attendu |
| --- | --- | --- |
| Frontend React | http://localhost:5173 | Application accessible |
| Backend Express | http://localhost:3000/api/health | JSON avec `status: "ok"` |
| PostgreSQL | `127.0.0.1:55432` | Conteneur Docker `healthy` |

Pour lancer Roamio au quotidien, une seule commande suffit depuis la racine :

```bash
npm run dev
```

Elle démarre PostgreSQL, attend qu'il soit prêt, puis lance le Backend et le Frontend dans le même terminal. `Ctrl + C` arrête le Backend et le Frontend ; PostgreSQL reste démarré (`npm run db:down` pour l'arrêter).

Il est aussi possible de lancer chaque service dans un terminal séparé :

**Terminal 1 — PostgreSQL (racine)**

```bash
docker compose up -d
```

**Terminal 2 — Backend**

```bash
cd backend
npm run dev
```

**Terminal 3 — Frontend**

```bash
cd frontend
npm run dev
```

L'application est ensuite accessible sur http://localhost:5173/.

> **Remarque :** ces instructions démarrent l'environnement technique. La création des tables et l'application des migrations PostgreSQL seront documentées lorsque les scripts de migration seront opérationnels.

---

## Workflow Git

**Règle d'équipe : 1 User Story = 1 carte Trello = 1 branche = 1 Pull Request.**

Le Back, le Front et les tests d'une US vont dans la même branche.

```text
main        ← Code stable, livré. Jamais de push direct.
  └── develop   ← Intégration. Cible de toutes les PR.
        ├── feat/auth-01/user-registration
        ├── feat/plan-03/create-meal
        ├── fix/auth-01/email-validation
        └── ...
```

**1. Partir de `develop` à jour :**

```bash
git checkout develop
git pull origin develop
```

**2. Créer la branche de l'US :**

```bash
git checkout -b feat/auth-01/user-registration
```

**3.** Committer, pousser, ouvrir une PR **vers `develop`**.

**4.** Après validation et merge, supprimer la branche.

**5.** `develop` est mergée dans `main` à chaque fin de sprint.

> ⚠️ Pas de push direct sur `main` ni sur `develop`. Tout passe par une PR.

---

## Conventions de nommage

Détail complet : [Conventions](docs/conventions/conventions.md).

| Support | Format | Exemple |
| --- | --- | --- |
| Carte Trello | `[US-ID] Titre en français` | `[AUTH-01] Créer un compte utilisateur` |
| Branche | `type/us-id/description-courte` (minuscules, anglais, kebab-case) | `feat/auth-01/user-registration` |
| Commit | `type(module): [US-ID] English imperative description` | `feat(auth): [AUTH-01] Add registration endpoint` |
| Pull Request | `[US-ID] Description en anglais` | `[AUTH-01] Implement user registration` |

Types : `feat`, `fix`, `refactor`, `test`, `docs`, `style`, `chore`, `ci`.

Hors User Stories : `DS-xx` (Design System), `SETUP-xx` (initialisation, configuration) et `CONC-xx` (conception), ex. `chore/setup-01/project-init`.

---

## Pull Requests

### Description

```markdown
## Résumé
Ce que fait la PR, en 1 à 3 lignes.

## Trello
<lien vers la carte [US-ID]>

## Critères d'acceptation vérifiés
- [x] …

## Tests effectués
- …

## Captures (si l'interface change)
```

### Checklist avant d'ouvrir la PR

- [ ] La branche respecte la convention `type/us-id/description`.
- [ ] La branche est à jour avec `develop`.
- [ ] Le code compile / se lance sans erreur.
- [ ] Les tests passent.
- [ ] Pas de `console.log`, code commenté ou fichier inutile.
- [ ] La PR cible bien `develop`.

### Revue et merge

- Au moins **1 approbation** d'un autre membre avant merge.
- L'auteur ne merge pas sans relecture.
- Merge en **Squash and merge**.
- Supprimer la branche après le merge.
- Carte Trello déplacée en *Terminé* (voir la [Definition of Done](docs/planning/planning.md#5-rituels-et-definition-of-done)).

---

## Équipe

| Nom | Rôle | Périmètre | GitHub |
| --- | --- | --- | --- |
| Antoine | Dev full-stack | AUTH | — |
| Ludwig | Dev full-stack | TRIP | — |
| Zoe | Dev full-stack | MEMBER | — |
| Cécile | Dev full-stack | Design System → PLAN | — |