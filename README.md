# Roamio

> Projet P2 — Simplon CDA (promo P9)

**Roamio** est une application web collaborative qui permet à plusieurs amis de **préparer, organiser et gérer un voyage ensemble** : voyages, participants, programme jour par jour, puis budget et comptes entre amis.

> *Exemple : quatre amis organisent un voyage au Japon. Chacun rejoint le voyage, consulte le programme, ajoute des repas, transports, logements et activités, puis suit les dépenses et qui doit combien à qui.*

**Équipe :** 4 développeurs · **Durée :** 4 semaines (1 semaine de conception + 3 sprints d'une semaine)

---

## Sommaire

- [Documentation](#documentation)
- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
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
| [docs/user-stories.md](docs/user-stories.md) | Les 47 User Stories, critères d'acceptation, découpage Back / Front, stratégie de tests |
| [docs/api.md](docs/api.md) | API REST prévisionnelle : 52 endpoints, contrats JSON, codes d'erreur, règles d'intégrité |
| [docs/data-model.md](docs/data-model.md) | MPD PostgreSQL : tables, vues, contraintes, points à arbitrer |
| [docs/planning.md](docs/planning.md) | Rétro-planning des 3 sprints, responsabilités, Definition of Done |
| [docs/conventions.md](docs/conventions.md) | Nommage des cartes Trello, branches, commits et Pull Requests |
| [docs/wireframes.md](docs/wireframes.md) | Les 18 écrans des wireframes V1 et leurs US |

---

## Fonctionnalités

47 User Stories réparties en 7 modules. Détail : [docs/user-stories.md](docs/user-stories.md).

### MVP — Must Have

| Module | Ce que l'utilisateur peut faire | Nb US |
| --- | --- | --- |
| 🔐 **AUTH** — Authentification & profil | Créer un compte, se connecter / déconnecter, consulter et modifier son profil, supprimer son compte (anonymisation : « Membre supprimé »). | 6 |
| ✈️ **TRIP** — Voyages | Créer, consulter, modifier, supprimer un voyage (nom, destination, dates, description, devise, budget). Voir la durée et un récapitulatif. | 6 |
| 👥 **MEMBER** — Participants | Inviter un utilisateur existant, accepter / refuser une invitation, voir les membres et leur rôle, retirer un membre, quitter un voyage, transfert automatique de l'organisateur. | 8 |
| 📅 **PLAN** — Planning | Voir les journées du voyage ; ajouter, consulter, modifier, supprimer des **repas, transports, hébergements et activités** ; tri chronologique, filtres par jour et par type. | 10 |

### Should Have — si le MVP est terminé et stable

| Module | Ce que l'utilisateur peut faire | Nb US |
| --- | --- | --- |
| 💰 **BUDG** — Budget & dépenses | Fixer un budget, saisir et catégoriser des dépenses, voir le dépensé et le restant. | 7 |
| ➗ **SPLIT** — Répartition | Répartir une dépense (parts égales, montants, nombre de parts), voir son solde. | 5 |
| 💸 **SETTLE** — Remboursements | Enregistrer, consulter, corriger ou annuler un remboursement ; voir qui doit combien à qui. | 5 |

US retirées du périmètre : `AUTH-06`, `AUTH-07`, `TRIP-06`, `BUDG-04` (la conversion multidevise n'est pas dans le MVP).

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
| Tests               | Vitest / Jest, Supertest, React Testing Library, Cypress |
| Documentation API   | Swagger / OpenAPI ou Postman             |
| Maquettes           | Figma                                    |
| Gestion de projet   | Trello (Kanban)                          |
| Versioning          | Git / GitHub                             |

---

## Modèle de données

Base relationnelle conçue avec la méthode **MERISE** (MCD → MLD → MPD). MPD PostgreSQL : **11 tables, 2 vues**. Détail : [docs/data-model.md](docs/data-model.md).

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
| 🟣 **Semaine 1** | Analyse & conception | Cahier des charges, 47 user stories, Trello, wireframes, MCD / MLD / MPD, API prévisionnelle, conventions |
| 🔵 **Sprint 1** | Socle | Projet React + Express lancé, PostgreSQL connecté, premiers endpoints AUTH / TRIP / MEMBER, Design System |
| 🟢 **Sprint 2** | Fonctionnel | Parcours inscription → connexion → création de voyage → invitation ; premiers écrans du planning |
| 🟠 **Sprint 3** | Livraison | MVP AUTH / TRIP / MEMBER / PLAN intégré et testé, parcours E2E, documentation, démo |

Répartition : **A** → AUTH · **L** → TRIP · **Z** → MEMBER · **C** → Design System puis PLAN. Détail et Definition of Done : [docs/planning.md](docs/planning.md).

---

## Installation

```bash
git clone https://github.com/SIMPLON-DIST-CDA-P9-200473/P2---Roamio.git
cd P2---Roamio
# TODO : commandes d'installation et de lancement (SETUP-01, SETUP-02)
```

---

## Workflow Git

**Règle d'équipe : 1 User Story = 1 carte Trello = 1 branche = 1 Pull Request.** Le Back, le Front et les tests d'une US vont dans la même branche.

```
main        ← code stable, livré. Jamais de push direct.
  └── develop   ← intégration. Cible de toutes les PR.
        ├── feat/auth-01/user-registration
        ├── feat/plan-03/create-meal
        ├── fix/auth-01/email-validation
        └── ...
```

1. Partir de `develop` à jour :
   ```bash
   git checkout develop
   git pull origin develop
   ```
2. Créer la branche de l'US :
   ```bash
   git checkout -b feat/auth-01/user-registration
   ```
3. Committer, pousser, ouvrir une PR **vers `develop`**.
4. Après validation et merge, supprimer la branche.
5. `develop` est mergée dans `main` à chaque fin de sprint.

> ⚠️ Pas de push direct sur `main` ni sur `develop`. Tout passe par une PR.

---

## Conventions de nommage

Détail complet : [docs/conventions.md](docs/conventions.md).

| Support | Format | Exemple |
| --- | --- | --- |
| Carte Trello | `[US-ID] Titre en français` | `[AUTH-01] Créer un compte utilisateur` |
| Branche | `type/us-id/description-courte` (minuscules, anglais, kebab-case) | `feat/auth-01/user-registration` |
| Commit | `type(module): [US-ID] English imperative description` | `feat(auth): [AUTH-01] Add registration endpoint` |
| Pull Request | `[US-ID] Description en anglais` | `[AUTH-01] Implement user registration` |

Types : `feat`, `fix`, `refactor`, `test`, `docs`, `style`, `chore`, `ci`.

Hors User Stories : `DS-xx` (Design System) et `SETUP-xx` (initialisation, configuration), ex. `chore/setup-01/project-init`.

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

- [ ] La branche respecte la convention `type/us-id/description`
- [ ] La branche est à jour avec `develop` (`git pull origin develop`)
- [ ] Le code compile / se lance sans erreur
- [ ] Les tests passent
- [ ] Pas de `console.log`, code commenté ou fichier inutile
- [ ] La PR cible bien `develop`

### Revue et merge

- Au moins **1 approbation** d'un autre membre avant merge
- L'auteur ne merge pas sans relecture
- Merge en **Squash and merge**
- Supprimer la branche après le merge
- Carte Trello déplacée en *Terminé* (voir la [Definition of Done](docs/planning.md#5-rituels-et-definition-of-done))

---

## Équipe

| Nom     | Rôle            | Périmètre | GitHub |
| ------- | --------------- | --------- | ------ |
| Antoine | Dev full-stack  | AUTH      | —      |
| Ludwig  | Dev full-stack  | TRIP      | —      |
| Zoe     | Dev full-stack  | MEMBER    | —      |
| Cécile  | Dev full-stack  | Design System → PLAN | https://github.com/cecilepardo |
