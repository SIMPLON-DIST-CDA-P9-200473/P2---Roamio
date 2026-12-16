# Conventions de nommage — Trello, Git, commits, Pull Requests

> Source : *Roamio_04 — Convention de nommage Trello / Git* (14/12/2026).

## Règle d'équipe

**1 User Story = 1 carte Trello = 1 branche Git = 1 Pull Request.**

Le Frontend, le Backend et les tests d'une US sont regroupés dans la **même carte** et la **même branche**. Une branche contient plusieurs commits.

## 1. Identifiant de User Story

On garde les identifiants du cahier des charges. Pas d'identifiant concurrent (ex. `CEC-01`) pour la même fonctionnalité.

| Module | Préfixe | Exemple |
| --- | --- | --- |
| Authentification | `AUTH` | `AUTH-01` |
| Voyages | `TRIP` | `TRIP-01` |
| Participants | `MEMBER` | `MEMBER-01` |
| Planning | `PLAN` | `PLAN-03` |
| Budget | `BUDG` | `BUDG-01` |
| Répartition | `SPLIT` | `SPLIT-01` |
| Remboursements | `SETTLE` | `SETTLE-01` |
| Design System | `DS` | `DS-01` |
| Initialisation / config | `SETUP` | `SETUP-01` |
| Conception (analyse, Merise, documentation) | `CONC` | `CONC-01` |

> Les trous de numérotation (`AUTH-06`, `AUTH-07`, `TRIP-06`, `BUDG-04` supprimées) sont conservés. **On ne renumérote pas.**

## 2. Cartes Trello

Format : `[US-ID] Titre de la fonctionnalité en français`

```
[AUTH-01] Créer un compte utilisateur
[TRIP-01] Créer un voyage
[MEMBER-01] Inviter un utilisateur à un voyage
[PLAN-03] Planifier un repas
```

Checklist dans chaque carte :

- [ ] Backend (API, logique, base)
- [ ] Frontend (composants, formulaires, appel API)
- [ ] Tests (unitaires, intégration, parcours complet)
- [ ] Documentation si nécessaire

> ⚠️ Pas de cartes séparées `[BACK]` / `[FRONT]`. Les mentions `[AUTH][BACK] …` / `[AUTH][FRONT] …` du document des User Stories sont remplacées par ce format.

## 3. Branches Git

Format : `type/us-id/description-courte` — minuscules, anglais, kebab-case.

```
feat/auth-01/user-registration
feat/auth-02/user-login
feat/trip-01/create-trip
feat/member-01/invite-user
feat/plan-03/create-meal
fix/auth-01/email-validation
```

La branche `feat/auth-01/user-registration` contient le formulaire React, l'endpoint Express, les validations et les tests.

Workflow : voir [Workflow Git](../../README.md#workflow-git).

## 4. Messages de commit

Format : `type(module): [US-ID] English imperative description`

```
feat(auth): [AUTH-01] Add registration endpoint
feat(auth): [AUTH-01] Create registration form
feat(auth): [AUTH-01] Connect registration form to API
test(auth): [AUTH-01] Add registration tests
fix(auth): [AUTH-01] Fix email validation
```

| Type | Usage |
| --- | --- |
| `feat` | Nouvelle fonctionnalité |
| `fix` | Correction d'un bug |
| `refactor` | Réorganisation du code sans changement fonctionnel |
| `test` | Ajout ou modification de tests |
| `docs` | Documentation |
| `style` | Formatage du code sans modification de logique |
| `chore` | Maintenance, dépendances, configuration |
| `ci` | Automatisation et intégration continue |

## 5. Pull Requests

Titre : `[US-ID] Description en anglais`

```
[AUTH-01] Implement user registration
[PLAN-03] Implement meal planning
```

Contenu de la description :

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

## 6. Exceptions : Design System, configuration et conception

| Objet | Carte Trello | Branche | Commit |
| --- | --- | --- | --- |
| Design tokens | `[DS-01] Définir la charte graphique` | `feat/ds-01/design-tokens` | `feat(ds): [DS-01] Add design tokens` |
| Composants UI | `[DS-02] Créer les composants réutilisables` | `feat/ds-02/ui-components` | `feat(ds): [DS-02] Add UI components` |
| Maquettes | `[DS-03] Réaliser les maquettes` | — (Figma) | — |
| Initialisation | `[SETUP-01] Initialiser le projet` | `chore/setup-01/project-init` | `chore(setup): [SETUP-01] Initialize project` |
| Base de données | `[SETUP-02] Configurer PostgreSQL` | `chore/setup-02/database-config` | `chore(setup): [SETUP-02] Configure database` |
| Gestion de projet | `[SETUP-03] Configurer le tableau Trello` | `docs/setup-03/…` si la doc change | `docs(setup): [SETUP-03] …` |

Les cartes de la phase de conception utilisent le préfixe `CONC` :

| Carte Trello | Livrable |
| --- | --- |
| `[CONC-01] Rédiger le cahier des charges` | Cahier des charges |
| `[CONC-02] Rédiger les user stories` | [user-stories.md](../user-stories/user-stories.md) |
| `[CONC-03] Créer le dictionnaire de données` | Dictionnaire de données |
| `[CONC-04] Réaliser le MCD` | MCD |
| `[CONC-05] Réaliser le MLD` | MLD |
| `[CONC-06] Réaliser le MPD` | [data-model.md](../merise/data-model.md) |
| `[CONC-07] Documenter les routes REST prévisionnelles` | [api.md](../api/api.md) |

Une modification de ces documents suit le format habituel : branche `docs/conc-02/…`, commit `docs(conc): [CONC-02] …`.

## 7. Exemple complet : AUTH-01

| Support | Référence |
| --- | --- |
| User Story | AUTH-01 — Créer un compte utilisateur |
| Trello | `[AUTH-01] Créer un compte utilisateur` |
| Branche | `feat/auth-01/user-registration` |
| Commits | `feat(auth): [AUTH-01] Add registration endpoint`<br>`feat(auth): [AUTH-01] Create registration form`<br>`test(auth): [AUTH-01] Add registration tests` |
| Pull Request | `[AUTH-01] Implement user registration` |
