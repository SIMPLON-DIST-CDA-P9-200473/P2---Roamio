# Roamio

> Projet P2 — Simplon CDA (promo P9)

**Roamio** est une application web collaborative qui permet à plusieurs utilisateurs de **préparer, organiser et gérer un voyage ensemble** : voyages, participants et planning des activités, réunis sur une seule plateforme.

> *Exemple : quatre amis organisent un voyage au Japon. Chacun rejoint le voyage, consulte le programme, ajoute des activités et participe à la préparation.*

**Équipe :** 4 développeurs · **Durée :** 4 semaines

---

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Modèle de données](#modèle-de-données)
- [Planning](#planning)
- [Installation](#installation)
- [Workflow Git](#workflow-git)
- [Nomenclature des branches](#nomenclature-des-branches)
- [Convention de commits](#convention-de-commits)
- [Pull Requests](#pull-requests)
- [Équipe](#équipe)

---

## Fonctionnalités

### MVP

| Module | Ce que l'utilisateur peut faire |
| ------ | ------------------------------- |
| 🔐 **Authentification & profil** | Créer un compte, se connecter / déconnecter, modifier son profil (nom, e-mail). Accès limité aux voyages dont il est participant. Mots de passe stockés de façon sécurisée. |
| ✈️ **Voyages** | Créer, consulter, modifier, supprimer un voyage (nom, destination, dates, description) selon ses permissions. Voir la durée et les participants. |
| 👥 **Participants** | Ajouter un utilisateur existant, voir la liste, distinguer organisateur et membres, retirer un participant, quitter un voyage. |
| 📅 **Planning** | Voir les journées du voyage, ajouter / modifier / supprimer une activité (titre, heure, lieu, description, catégorie), tri chronologique, filtre par journée. |

### Bonus (uniquement si le MVP est terminé et stable)

- 💰 **Budget prévisionnel** : budget total, dépenses estimées par catégorie, montant restant.
- ✅ **Checklist collaborative** : tâches de préparation assignées, avec date limite et statut.
- 🗳️ Sondages · 🗺️ Carte interactive · 💬 Commentaires · 💸 Partage des dépenses · 🌤️ Météo · 🔔 Notifications · 📄 Export PDF · ↕️ Drag & drop

> **Priorité : un MVP cohérent, fonctionnel, sécurisé et maintenable, plutôt que beaucoup de fonctionnalités.**

---

## Stack technique

| Couche              | Techno                                   |
| ------------------- | ---------------------------------------- |
| Front-end           | React (JavaScript)                       |
| Back-end            | Node.js + Express (API REST)             |
| Base de données     | PostgreSQL                               |
| Accès aux données   | Prisma ORM *(à confirmer)*               |
| Conteneurisation    | Docker / Docker Compose                  |
| Tests               | Vitest / Jest, Supertest                 |
| Documentation API   | Swagger / OpenAPI ou Postman             |
| Maquettes           | Figma                                    |
| Gestion de projet   | Trello (Kanban)                          |
| Versioning          | Git / GitHub                             |

---

## Modèle de données

Base relationnelle conçue avec la méthode **MERISE** (MCD → MLD → MPD).

| Table               | Rôle                                                         | Périmètre |
| ------------------- | ------------------------------------------------------------ | --------- |
| `users`             | Comptes utilisateurs                                         | MVP       |
| `trips`             | Voyages                                                      | MVP       |
| `trip_participants` | Lien plusieurs-à-plusieurs users ↔ trips, avec le rôle (organisateur / membre) | MVP |
| `activities`        | Activités du planning, rattachées à un voyage et une date    | MVP       |
| `budget_items`      | Dépenses prévisionnelles                                     | Bonus     |
| `tasks`             | Tâches de la checklist                                       | Bonus     |

---

## Planning

| Semaine | Phase | Livrables principaux |
| ------- | ----- | -------------------- |
| 🟣 **S1** | Analyse & conception | Cahier des charges, user stories, Trello, maquettes Figma, dictionnaire de données, MCD / MLD / MPD, routes API prévisionnelles |
| 🔵 **S2** | Back-end & API REST | Base PostgreSQL, endpoints CRUD (auth, voyages, participants, activités), documentation et collection de tests API |
| 🟢 **S3** | Front-end React | Pages et composants, routes protégées, connexion à l'API, responsive |
| 🟠 **S4** | Tests & finalisation | Tests unitaires, corrections, sécurité, Docker Compose, documentation, démo |

---

## Installation

```bash
git clone https://github.com/SIMPLON-DIST-CDA-P9-200473/P2---Roamio.git
cd P2---Roamio
# TODO : commandes d'installation et de lancement
```

---

## Workflow Git

```
main        ← code stable, livré. Jamais de push direct.
  └── develop   ← intégration. Cible de toutes les PR.
        ├── feature/12-login-utilisateur
        ├── fix/27-crash-carte
        └── ...
```

1. Partir de `develop` à jour :
   ```bash
   git checkout develop
   git pull origin develop
   ```
2. Créer sa branche (voir nomenclature ci-dessous) :
   ```bash
   git checkout -b feature/12-login-utilisateur
   ```
3. Committer, pousser, ouvrir une PR **vers `develop`**.
4. Après validation et merge, supprimer la branche.
5. `develop` est mergée dans `main` à chaque fin de sprint / livraison.

> ⚠️ Pas de push direct sur `main` ni sur `develop`. Tout passe par une PR.

---

## Nomenclature des branches

### Format

```
<type>/<numéro-issue>-<description-courte>
```

- **`type`** : la nature du travail (liste ci-dessous)
- **`numéro-issue`** : le numéro de l'issue GitHub liée (si elle existe)
- **`description-courte`** : 2 à 5 mots, en minuscules, séparés par des tirets

### Types autorisés

| Type        | Quand l'utiliser                                         | Exemple                              |
| ----------- | -------------------------------------------------------- | ------------------------------------ |
| `feature/`  | Nouvelle fonctionnalité                                  | `feature/12-page-inscription`        |
| `fix/`      | Correction d'un bug (sur `develop`)                      | `fix/27-crash-carte-mobile`          |
| `hotfix/`   | Correction urgente en production (part de `main`)        | `hotfix/41-erreur-paiement`          |
| `refactor/` | Réécriture de code sans changement de comportement       | `refactor/33-service-utilisateur`    |
| `docs/`     | Documentation uniquement (README, wiki, commentaires)   | `docs/readme-installation`           |
| `test/`     | Ajout ou modification de tests                           | `test/18-tests-auth`                 |
| `chore/`    | Config, dépendances, CI, outillage                       | `chore/config-eslint`                |
| `style/`    | Mise en forme / CSS, sans impact sur la logique          | `style/21-responsive-navbar`         |

### Règles

- ✅ Minuscules uniquement
- ✅ Tirets `-` pour séparer les mots
- ✅ Pas d'accents, pas d'espaces, pas de caractères spéciaux
- ✅ Une branche = un sujet (une issue)
- ❌ `Feature/Login` → majuscules
- ❌ `feature/login_utilisateur` → underscore
- ❌ `ma-branche`, `test2`, `ludo-wip` → pas de type, pas explicite

### Cas particulier : `hotfix/`

Un hotfix part de `main` et est mergé dans **`main` ET `develop`** :

```bash
git checkout main
git pull origin main
git checkout -b hotfix/41-erreur-paiement
# ... correction ...
# PR vers main, puis PR (ou merge) vers develop
```

---

## Convention de commits

On suit [Conventional Commits](https://www.conventionalcommits.org/fr/) avec les **mêmes types** que les branches :

```
<type>(<portée optionnelle>): <description à l'impératif>
```

Exemples :

```
feat(auth): ajoute le formulaire d'inscription
fix(map): corrige le crash au zoom sur mobile
docs: complète la section installation du README
chore: met à jour les dépendances
```

> Note : la branche s'appelle `feature/…` mais le commit utilise `feat:` (standard Conventional Commits).

---

## Pull Requests

### Titre

Même format qu'un commit :

```
feat(auth): page d'inscription (#12)
```

### Description

```markdown
## Quoi
Ce que fait la PR, en 1-3 lignes.

## Pourquoi
Closes #12

## Comment tester
1. Lancer l'appli
2. Aller sur /inscription
3. ...

## Captures (si UI)
```

> Écrire `Closes #<numéro>` ferme automatiquement l'issue au merge.

### Checklist avant d'ouvrir la PR

- [ ] La branche respecte la nomenclature
- [ ] La branche est à jour avec `develop` (`git pull origin develop`)
- [ ] Le code compile / se lance sans erreur
- [ ] Les tests passent
- [ ] Pas de `console.log`, code commenté ou fichier inutile
- [ ] La PR cible bien `develop` (ou `main` pour un `hotfix/`)

### Revue et merge

- Au moins **1 approbation** d'un autre membre de l'équipe avant merge
- L'auteur de la PR ne merge pas sans relecture
- Merge en **Squash and merge** pour garder un historique propre
- Supprimer la branche après le merge

---

## Équipe

| Nom     | Rôle            | GitHub |
| ------- | --------------- | ------ |
| Ludwig  | Dev full-stack  | —      |
| Cécile  | Dev full-stack  | —      |
| Antoine | Dev full-stack  | —      |
| Zoe     | Dev full-stack  | —      |
