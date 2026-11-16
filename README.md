# Roamio

> Projet P2 — Simplon CDA (promo P9)

<!-- TODO : décrire le projet en 2-3 phrases (le problème, pour qui, ce que fait l'appli) -->

---

## Sommaire

- [Stack technique](#stack-technique)
- [Installation](#installation)
- [Workflow Git](#workflow-git)
- [Nomenclature des branches](#nomenclature-des-branches)
- [Convention de commits](#convention-de-commits)
- [Pull Requests](#pull-requests)
- [Équipe](#équipe)

---

## Stack technique

| Couche          | Techno                  |
| --------------- | ----------------------- |
| Front-end       | React (JavaScript)      |
| Back-end        | Node.js + Express       |
| Base de données | PostgreSQL              |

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

<!-- TODO : compléter -->

| Nom | Rôle | GitHub |
| --- | ---- | ------ |
|     |      |        |
