# Rétro-planning — 3 sprints d'une semaine

> Source : *Roamio_03 — Rétro-planning 3 sprints* (14/12/2026).

**Périmètre prioritaire :** AUTH, TRIP, MEMBER, PLAN (Must Have).
**Hors du cœur des 3 sprints :** BUDG, SPLIT, SETTLE (Should Have), traités seulement si le MVP est stable.

## 1. Répartition des responsabilités

| Membre | Périmètre | Responsabilité |
| --- | --- | --- |
| **A** | AUTH | Inscription, connexion, profils, suppression de compte, authentification |
| **L** | TRIP | Création, liste, détails, modification, suppression des voyages |
| **Z** | MEMBER | Invitations, participations, rôles, départ et transfert d'organisateur |
| **C** | DESIGN SYSTEM → PLAN | Design tokens et composants UI communs, puis planning (repas, transports, hébergements, activités) |

Chaque responsable réalise ses US **de bout en bout** (Backend + Frontend + tests).

## 2. Vue synthétique

| Responsable | Sprint 1 — Socle | Sprint 2 — Fonctionnel | Sprint 3 — Livraison |
| --- | --- | --- | --- |
| A · AUTH | API inscription / connexion, session, protections | Interfaces connexion, inscription, profil ; intégration API | Suppression / anonymisation ; tests ; correctifs |
| L · TRIP | API voyages et validation des dates | Pages liste, création, détails et modification | Suppression, permissions ; tests ; correctifs |
| Z · MEMBER | API invitations, statut, rôles | Interfaces invitation, réponses et participants | Départ / retrait, transfert ; tests ; correctifs |
| C · DS / PLAN | **Design System prioritaire** : tokens, champs, boutons, cartes, modales | API planning pour les 4 tables ; premières interfaces | Finaliser CRUD, tri / filtres, intégration et tests |

## 3. Détail des sprints

### Sprint 1 — Fondations

**Objectif :** une base technique commune : API principales démarrées, PostgreSQL connecté, Design System partagé.

- **A / AUTH** — inscription et connexion côté API ; hachage du mot de passe ; contrôle des comptes actifs.
- **L / TRIP** — CRUD API voyage, validation des dates, association avec le créateur.
- **Z / MEMBER** — invitations `pending` / `accepted` / `declined`, participations, premiers contrôles de rôles.
- **C / DESIGN SYSTEM** — couleurs, typographies, espacements, états ; composants React (boutons, formulaires, cartes, modales, navigation).

Critères de fin de sprint :

- [ ] Application React et API Express lancées ; connexion PostgreSQL vérifiée
- [ ] Premiers endpoints AUTH / TRIP / MEMBER intégrables
- [ ] Design System initial documenté et utilisable par toute l'équipe
- [ ] Dépôt Git et conventions de nommage partagés

### Sprint 2 — Fonctionnalités

**Objectif :** un utilisateur peut se connecter, créer un voyage et inviter un membre depuis l'interface ; le planning a ses premiers écrans.

- **A / AUTH** — pages inscription, connexion, profil ; connexion Frontend ↔ API.
- **L / TRIP** — liste des voyages, formulaires création / modification, page de détails.
- **Z / MEMBER** — invitations, accepter / refuser, liste des membres, affichage des rôles.
- **C / PLAN** — API et formulaires des 4 types (`meal`, `transport`, `accommodation`, `activity`) ; vue planning initiale.

Critères de fin de sprint :

- [ ] Parcours inscription → connexion → création de voyage réalisable
- [ ] Invitation et réponse à une invitation utilisables
- [ ] Premier affichage du programme via les 4 tables indépendantes
- [ ] Interface cohérente avec le Design System

### Sprint 3 — Stabilisation et démonstration

**Objectif :** MVP AUTH / TRIP / MEMBER / PLAN intégré, testé, démontrable et documenté.

- **A / AUTH** — anonymisation, contrôles d'accès, corrections, tests.
- **L / TRIP** — suppression des voyages, permissions, tests, corrections.
- **Z / MEMBER** — retrait / départ, transfert du rôle d'organisateur, tests, corrections.
- **C / PLAN** — fin du CRUD des éléments, tri chronologique, filtres, tests, corrections.

Critères de fin de sprint :

- [ ] Fonctionnalités Must Have prioritaires intégrées et testées
- [ ] Tests unitaires, API / intégration, composants React et un parcours E2E prioritaire
- [ ] Erreurs bloquantes corrigées ; README et API prévisionnelle ajustés
- [ ] Démonstration complète, de la création d'un compte au planning

## 4. Dépendances et points de vigilance

- **Design System** : les composants communs doivent être livrés au Sprint 1 pour ne pas bloquer les autres interfaces.
- **TRIP avant MEMBER et PLAN** : il faut pouvoir créer un voyage et y accéder avant d'inviter ou de planifier.
- **AUTH est transversal** : les routes privées ont besoin d'une authentification qui marche pour tester les intégrations.
- **PLAN est lourd** (4 ressources SQL) en Sprints 2 et 3 : prévoir de l'aide si TRIP termine plus tôt.
- **Transfert d'organisateur** : la règle « première personne invitée » demande une décision sur la date d'invitation (le SQL n'a que `joined_at`). Voir [modèle de données](data-model.md#points-à-arbitrer).
- **Livraison** : Must Have avant les modules financiers BUDG / SPLIT / SETTLE.

## 5. Rituels et Definition of Done

| Moment | Rituel |
| --- | --- |
| Chaque matin | Point de 10–15 min : fait, prévu, blocages |
| Pendant le sprint | 1 US = 1 carte Trello = 1 branche = 1 PR ; checklist Front + Back + Tests |
| Avant fusion | Relecture de code, tests automatisés, vérification métier |
| Vendredi | Démo des US terminées, revue des critères, préparation du sprint suivant |

**Definition of Done** — une US est terminée quand :

- [ ] ses critères d'acceptation sont vérifiés
- [ ] Backend et Frontend sont intégrés
- [ ] les permissions sont validées
- [ ] les tests pertinents passent
- [ ] la PR est relue et fusionnée
- [ ] la carte Trello est clôturée
