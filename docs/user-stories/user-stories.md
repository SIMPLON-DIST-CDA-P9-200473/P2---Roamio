# User Stories (47)

> Source : *Roamio_01 — 47 User Stories*, version alignée sur le MPD PostgreSQL (14/12/2026).
> Les endpoints cités sont détaillés dans [api.md](../api.md). Les tables et colonnes dans [data-model.md](../data-model.md).

## Sommaire

| Module | Domaine | Priorité | Nb US |
| --- | --- | --- | --- |
| [AUTH](#auth--authentification-et-profils) | Authentification et profils | Must Have | 6 |
| [TRIP](#trip--gestion-des-voyages) | Gestion des voyages | Must Have | 6 |
| [MEMBER](#member--participants-et-invitations) | Participants et invitations | Must Have | 8 |
| [PLAN](#plan--planning) | Planning et éléments du programme | Must Have | 10 |
| [BUDG](#budg--budget-et-dépenses) | Budget et dépenses | Should Have | 7 |
| [SPLIT](#split--répartition-des-dépenses) | Répartition des dépenses | Should Have | 5 |
| [SETTLE](#settle--remboursements-entre-amis) | Remboursements entre amis | Should Have | 5 |
| **Total** | | | **47** |

## Décisions et limites

- **US retirées** : `AUTH-06`, `AUTH-07`, `TRIP-06`, `BUDG-04`. Les autres identifiants ne sont pas renumérotés. La durée du voyage est affichée dans TRIP-03.
- **Planning** : 4 tables indépendantes (`meal`, `transport`, `accommodation`, `activity`). Plus de table `action` ni d'`activity` parente.
- **Calculs** : montants convertis et nuits / durées en colonnes `GENERATED STORED` ; soldes et budget restant via les vues SQL.
- **Règles non couvertes par le SQL** (transfert d'organisateur, dates des éléments dans le voyage, somme des parts, appartenance payeur / bénéficiaire) : Backend.
- **Multidevise** : hors MVP côté Frontend (BUDG-04 supprimée) ; les colonnes SQL restent.
- **Permissions** d'édition / suppression des éléments, dépenses et remboursements : à arbitrer.

Chaque US se traite en une carte Trello `[US-ID] Titre` et une branche (voir [conventions.md](../conventions.md)). Calendrier indicatif du document source : Backend en semaine 2, Frontend en semaine 3.

---

## AUTH — Authentification et profils

### AUTH-01 — Créer un compte utilisateur

*En tant que visiteur, je souhaite créer un compte afin de pouvoir accéder à Roamio et organiser mes voyages.*

- [ ] Saisir prénom, nom, e-mail, mot de passe et confirmation
- [ ] Vérifier les champs obligatoires et le format de l'e-mail
- [ ] Refuser un e-mail déjà utilisé
- [ ] Enregistrer le rôle `user` par défaut
- [ ] Hacher le mot de passe avant stockage
- [ ] Confirmer la création du compte

**Back** : `POST /api/auth/register` — UUID auto, `user_role=user`, `user_created_at=now()`, e-mail unique, hachage dans `password_hash`.
**Front** : page d'inscription, validation, messages de confirmation / erreur.
**Note** : le mot de passe en clair n'est jamais renvoyé.

### AUTH-02 — Se connecter à son compte

*En tant qu'utilisateur inscrit, je souhaite me connecter afin d'accéder à mes voyages et à mon espace personnel.*

- [ ] Saisir e-mail et mot de passe
- [ ] Vérifier les identifiants ; refuser une identification incorrecte
- [ ] Refuser un compte supprimé
- [ ] Rediriger vers *Mes voyages*

**Back** : `POST /api/auth/login` — contrôle e-mail + `password_hash`, refus si `user_is_deleted=true` ; session ou jeton à choisir.
**Front** : page de connexion, état connecté, redirection.

### AUTH-03 — Consulter son profil

*En tant qu'utilisateur connecté, je souhaite consulter mon profil afin de retrouver mes informations personnelles.*

- [ ] Afficher prénom, nom, e-mail
- [ ] Ne montrer que les données du compte connecté
- [ ] Ne jamais afficher le mot de passe ni son empreinte
- [ ] Refuser les accès non authentifiés

**Back** : `GET /api/users/me`. **Front** : page *Mon profil*.

### AUTH-04 — Modifier son profil

*En tant qu'utilisateur connecté, je souhaite modifier mes informations personnelles afin de maintenir mon profil à jour.*

- [ ] Modifier prénom, nom, e-mail (formulaire prérempli)
- [ ] Vérifier format et unicité de l'e-mail
- [ ] Interdire la modification du compte d'autrui
- [ ] Confirmer l'enregistrement

**Back** : `PATCH /api/users/me`. **Front** : formulaire prérempli, validations, confirmation.

### AUTH-05 — Se déconnecter

*En tant qu'utilisateur connecté, je souhaite me déconnecter afin de protéger l'accès à mon compte.*

- [ ] Bouton de déconnexion
- [ ] Terminer la session ; rediriger vers la connexion
- [ ] Bloquer l'accès privé après déconnexion

**Back** : invalider la session (ou équivalent). **Front** : nettoyage de l'état utilisateur, redirection.

### AUTH-08 — Supprimer son compte

*En tant qu'utilisateur connecté, je souhaite supprimer mon compte afin de ne plus utiliser Roamio, tout en conservant l'historique nécessaire des voyages et dépenses partagés.*

- [ ] Confirmation explicite
- [ ] `user_is_deleted=true` et `user_deleted_at` renseigné
- [ ] `first_name`, `last_name`, `user_email`, `password_hash` à `NULL` (`chk_user_deletion`)
- [ ] Session révoquée, connexion bloquée
- [ ] « Membre supprimé » affiché dans les historiques
- [ ] Sortie des voyages et transfert éventuel de l'organisateur en transaction

**Back** : `PATCH /api/users/me/deletion` — anonymisation atomique, `user_id` conservé pour les FK.
**Front** : confirmation puis sortie du compte.
**⚠️** Pas de trigger SQL de transfert d'organisateur : à coder côté application.

---

## TRIP — Gestion des voyages

### TRIP-01 — Créer un voyage

*En tant qu'utilisateur connecté, je souhaite créer un voyage afin de commencer à organiser un séjour avec mes amis.*

- [ ] Renseigner `trip_name`, `trip_destination`, `trip_start_date`, `trip_end_date`
- [ ] Refuser une fin antérieure au début
- [ ] `trip_description` et `trip_currency` (EUR par défaut) facultatifs
- [ ] `budget_total_amount` facultatif, ≥ 0 si présent
- [ ] `created_by` = utilisateur connecté
- [ ] Dans la même transaction : participation `organizer`, `accepted`, `joined_at` renseigné

**Back** : `POST /api/trips`. `trip_duration` calculé par PostgreSQL, jamais saisi.
**Front** : formulaire de création (dates, devise, budget).

### TRIP-02 — Consulter ses voyages

*En tant qu'utilisateur connecté, je souhaite consulter mes voyages afin de retrouver les séjours que j'organise ou auxquels je participe.*

- [ ] Voyages créés et rejoints ; pas les invitations refusées
- [ ] Nom, destination, dates, rôle de l'utilisateur
- [ ] État vide

**Back** : `GET /api/trips` (participations acceptées). **Front** : tableau de bord *Mes voyages*.

### TRIP-03 — Consulter les détails d'un voyage

*En tant que participant, je souhaite consulter les informations détaillées d'un voyage afin de préparer mon séjour.*

- [ ] Nom, destination, dates, description, devise
- [ ] `trip_duration` calculée
- [ ] Participants actifs
- [ ] Refuser les accès non autorisés

**Back** : `GET /api/trips/:tripId` (vérifie la participation). **Front** : page de détails.

### TRIP-04 — Modifier un voyage

*En tant qu'organisateur, je souhaite modifier les informations d'un voyage afin d'adapter son organisation.*

- [ ] Modifier nom, destination, dates, description
- [ ] Valider la cohérence des dates, y compris avec les éléments planifiés
- [ ] Réservé à l'organisateur

**Back** : `PATCH /api/trips/:tripId` — contrôle des éléments situés hors des nouvelles dates. **Front** : formulaire prérempli.

### TRIP-05 — Supprimer un voyage

*En tant qu'organisateur, je souhaite supprimer un voyage qui n'a plus lieu d'être.*

- [ ] Confirmation ; organisateur uniquement
- [ ] Voyage retiré des listes ; données liées supprimées
- [ ] Confirmation de suppression

**Back** : `DELETE /api/trips/:tripId` — `ON DELETE CASCADE` (participations, planning, dépenses, parts, remboursements).
**Front** : modale de confirmation, mise à jour de la liste.

### TRIP-07 — Consulter le récapitulatif d'un voyage

*En tant que participant, je souhaite un récapitulatif du voyage afin d'accéder rapidement aux principales informations.*

- [ ] Informations générales, nombre de participants actifs
- [ ] Éléments du programme
- [ ] Budget total et restant si disponibles
- [ ] Accès aux sections du voyage

**Back** : `GET /api/trips/:tripId/summary` (4 tables de planning + `v_trip_budget`). **Front** : tableau de bord récapitulatif.

---

## MEMBER — Participants et invitations

### MEMBER-01 — Inviter un utilisateur à un voyage

*En tant qu'organisateur, je souhaite inviter un utilisateur existant afin qu'il rejoigne l'organisation du séjour.*

- [ ] Saisir l'e-mail d'un utilisateur existant, compte non supprimé
- [ ] Pas de doublon `pending` / `accepted`
- [ ] Créer `invitation_status=pending`, `trip_role=member`
- [ ] Confirmer l'envoi

**Back** : `POST /api/trips/:tripId/invitations` — `joined_at=NULL`, respecte `UNIQUE(user_id, trip_id)`. **Front** : formulaire d'invitation.

### MEMBER-02 — Consulter ses invitations

*En tant qu'utilisateur connecté, je souhaite consulter mes invitations afin de connaître les voyages proposés.*

- [ ] Invitations en attente avec nom et destination
- [ ] Informations de présentation autorisées seulement
- [ ] Séparées des voyages rejoints

**Back** : `GET /api/invitations`. **Front** : section *Mes invitations*.

### MEMBER-03 — Accepter une invitation

*En tant qu'invité, je souhaite accepter une invitation afin de rejoindre le voyage.*

- [ ] Seulement sa propre invitation
- [ ] `invitation_status=accepted` et `joined_at` renseigné
- [ ] Voyage visible dans *Mes voyages*, données partagées accessibles

**Back** : `PATCH /api/invitations/:participationId/accept` — mise à jour atomique (`chk_participation_joined`). **Front** : bouton *Accepter*.

### MEMBER-04 — Refuser une invitation

*En tant qu'invité, je souhaite refuser une invitation à un voyage qui ne m'intéresse pas.*

- [ ] Refuser une invitation en attente → `declined`
- [ ] Ne pas devenir participant ni accéder aux données privées
- [ ] Confirmation

**Back** : `PATCH /api/invitations/:participationId/decline` — `joined_at=NULL`. **Front** : bouton *Refuser*.

### MEMBER-05 — Consulter les participants

*En tant que participant, je souhaite consulter les membres du groupe afin de savoir qui participe.*

- [ ] Participations acceptées : prénom et nom
- [ ] « Membre supprimé » dans l'historique conservé
- [ ] Nombre de membres actifs
- [ ] Accès restreint

**Back** : `GET /api/trips/:tripId/participants`. **Front** : liste et compteur.

### MEMBER-06 — Identifier l'organisateur et les membres

*En tant que participant, je souhaite identifier l'organisateur et les membres afin de connaître les responsabilités.*

- [ ] Afficher `organizer` / `member`, organisateur mis en évidence
- [ ] Actions administratives réservées
- [ ] Toujours un organisateur actif

**Back** : `trip_role`, permissions, unicité de l'organisateur actif. **Front** : badges de rôle, boutons adaptés.

### MEMBER-07 — Retirer ou quitter un voyage

*En tant qu'organisateur, je souhaite retirer un membre ; en tant que membre, je souhaite quitter un voyage.*

- [ ] L'organisateur retire un membre actif ; le membre quitte son voyage
- [ ] Confirmation
- [ ] Accès révoqué, voyage retiré de *Mes voyages*
- [ ] Historiques financiers cohérents

**Back** : `DELETE /api/trips/:tripId/participants/:userId`, `POST /api/trips/:tripId/leave`. **Front** : actions *Retirer* / *Quitter*, modales.

### MEMBER-08 — Transférer automatiquement l'organisateur

*En tant que participant, je souhaite qu'un nouvel organisateur soit désigné quand l'organisateur part, afin de garantir la continuité du voyage.*

- [ ] Détecter le départ ou la suppression du compte de l'organisateur
- [ ] Choisir un membre actif (`accepted`, compte non supprimé)
- [ ] Ordre : première invitation, à défaut `joined_at` le plus ancien
- [ ] Mettre à jour `trip_role`
- [ ] Plus aucun membre actif → supprimer le voyage
- [ ] Le tout en transaction

**Back** : service métier transactionnel. **Front** : rafraîchir rôles et permissions.
**⚠️ À arbitrer** : premier invité ou premier à avoir accepté ? Seul `joined_at` existe ; ajouter `invited_at` si besoin.

---

## PLAN — Planning

### PLAN-01 — Consulter les journées du voyage

*En tant que participant, je souhaite consulter les journées de mon séjour afin de visualiser le programme.*

- [ ] Tous les jours entre `trip_start_date` et `trip_end_date`, même vides
- [ ] Repas, transports, hébergements, loisirs réunis
- [ ] Tri par date / heure de début, fuseaux des transports respectés
- [ ] 4 types distingués visuellement
- [ ] Accès refusé aux non-participants

**Back** : `GET /api/trips/:tripId/planning` — lit les 4 tables, ajoute un champ `type`, trie. **Front** : planning par jour, cartes typées, filtres.

### PLAN-02 — Ajouter un élément au programme

*En tant que participant, je souhaite ajouter un élément au planning afin d'organiser le séjour.*

- [ ] Choisir repas, transport, hébergement ou activité
- [ ] Formulaire propre au type
- [ ] Enregistrement dans la seule table choisie, lié par `trip_id`
- [ ] `created_by` = utilisateur connecté
- [ ] CHECK SQL + dates dans celles du voyage (API)
- [ ] Ne pas saisir les colonnes générées (`accommodation_nb_nights`)

**Back** : `POST /api/trips/:tripId/{meals|transports|accommodations|activities}`. **Front** : sélecteur de type, formulaires, erreurs.

### PLAN-03 — Planifier un repas

- [ ] `meal_name`, `meal_type` (`breakfast` / `lunch` / `dinner`), `meal_start`
- [ ] `meal_end`, lieu, description, lien facultatifs ; `meal_end ≥ meal_start`, URL valide
- [ ] Prix estimé (par personne / total), réservation, référence
- [ ] Affiché à la bonne date

**Back** : `POST /api/trips/:tripId/meals`. **Front** : formulaire *Repas*, carte.

### PLAN-04 — Planifier un transport

- [ ] `transport_name`, `transport_mode` (`plane`, `train`, `bus`, `car`, `carpool`, `ferry`, `other`), lieux de départ et d'arrivée
- [ ] Heure de départ obligatoire ; arrivée facultative et pas avant le départ
- [ ] Compagnie, numéro, description, lien facultatifs
- [ ] `transport_seats_available` ≥ 1, seulement pour `car` / `carpool`
- [ ] Prix estimé, base, réservation, référence

**Back** : `POST /api/trips/:tripId/transports` — `TIMESTAMPTZ` avec fuseau. **Front** : formulaire avec dates / fuseaux.

### PLAN-05 — Planifier un hébergement

- [ ] Nom, `accommodation_type` (`hotel`, `rental`, `hostel`, `camping`, `host`, `other`), début, fin (≥ début), lieu obligatoire
- [ ] `accommodation_nb_nights` affiché, calculé par PostgreSQL
- [ ] Lits, téléphone, lien, prix estimé, réservation facultatifs

**Back** : `POST /api/trips/:tripId/accommodations`. **Front** : formulaire, nombre de nuits automatique.

### PLAN-06 — Planifier une activité de loisir

- [ ] `activity_name`, `activity_start`
- [ ] Catégorie facultative : `visit`, `culture`, `sport`, `nature`, `nightlife`, `relaxation`, `other`
- [ ] Lieu, description, fin, lien, prix, réservation facultatifs ; dates et liens contrôlés

**Back** : `POST /api/trips/:tripId/activities` (insertion directe, pas de table `action`). **Front** : formulaire, carte.

### PLAN-07 — Consulter les détails d'un élément

- [ ] Détail d'un repas, transport, hébergement ou loisir
- [ ] Champs communs et spécifiques ; réservation, référence et prix si présents
- [ ] Jamais les données d'un autre voyage

**Back** : `GET /api/trips/:tripId/{type}/:itemId` (contrôle `trip_id`). **Front** : panneau de détail par type.

### PLAN-08 — Modifier un élément du programme

- [ ] Formulaire prérempli selon le type
- [ ] Permissions, dates, prix et enums contrôlés
- [ ] `updated_by` renseigné
- [ ] Les autres propriétés ne sont pas écrasées

**Back** : `PATCH /api/trips/:tripId/{type}/:itemId`. **Front** : formulaire d'édition.

### PLAN-09 — Supprimer un élément du programme

- [ ] Confirmation ; permissions et voyage vérifiés
- [ ] Suppression dans la seule table concernée
- [ ] Dépenses liées conservées (FK mise à `NULL`)
- [ ] Planning actualisé

**Back** : `DELETE /api/trips/:tripId/{type}/:itemId` — `expense.{meal_id,…}` en `ON DELETE SET NULL`. **Front** : confirmation, actualisation.

### PLAN-10 — Trier et filtrer le planning

- [ ] 4 types triés chronologiquement
- [ ] Filtres par date et par type ; retour à l'affichage complet
- [ ] Journées vides gérées ; tri cohérent avec les `TIMESTAMPTZ` des transports

**Back** : `GET /api/trips/:tripId/planning?date=YYYY-MM-DD&type=…`. **Front** : filtres jour / type, réinitialisation.

---

## BUDG — Budget et dépenses

### BUDG-01 — Définir le budget total d'un voyage

*En tant qu'organisateur, je souhaite définir le budget total afin de fixer le montant prévisionnel.*

- [ ] Afficher `budget_total_amount` s'il existe
- [ ] Organisateur : définir ou modifier (nullable) ; refuser une valeur négative
- [ ] Indicateurs actualisés, `remaining_amount` jamais saisi

**Back** : `PATCH /api/trips/:tripId/budget` ; `v_trip_budget` calcule `spent_amount` et `remaining_amount` (`NULL` si pas de budget).

### BUDG-02 — Ajouter une dépense

*En tant que participant, je souhaite enregistrer une dépense payée afin de suivre les frais réels.*

- [ ] Libellé, montant (> 0), devise, catégorie autorisée, date
- [ ] `paid_by` = payeur autorisé ; `trip_id`
- [ ] `expense_exchange_rate=1` si devise du voyage
- [ ] Répartition cohérente à l'enregistrement
- [ ] Lien facultatif vers **un seul** élément du programme

**Back** : `POST /api/trips/:tripId/expenses` — `expense_converted_amount` généré ; `num_nonnulls(meal_id, transport_id, accommodation_id, activity_id) <= 1`.

### BUDG-03 — Catégoriser les dépenses

- [ ] Catégories : transport, logement, repas, activité, courses, autre
- [ ] Refuser les catégories inconnues ; filtrer par catégorie

**Back** : `expense_category` ∈ `transport`, `accommodation`, `meal`, `activity`, `groceries`, `other` ; `GET …/expenses?category=…`.

### BUDG-05 — Consulter le budget restant

- [ ] Budget total, dépensé et restant (via `v_trip_budget`) dans la devise du voyage
- [ ] Dépassement signalé si `remaining_amount < 0`
- [ ] Les prix estimés du planning ne s'ajoutent pas aux dépenses réelles

**Back** : `GET /api/trips/:tripId/budget` (vue en lecture seule). **Front** : cartes et progression.

### BUDG-06 — Consulter les dépenses et leur répartition

- [ ] Liste, regroupement par catégorie, totaux dans la devise du voyage
- [ ] Graphique ; état vide

**Back** : `GET …/expenses` et `GET …/expenses/summary`. **Front** : tableau + graphique (ex. Recharts).

### BUDG-07 — Modifier une dépense

- [ ] Prérempli ; permissions ; devise et taux validés
- [ ] Montants recalculés ; cohérence des parts vérifiée

**Back** : `PATCH …/expenses/:expenseId` — revalidation des parts si le montant change.

### BUDG-08 — Supprimer une dépense

- [ ] Confirmation ; permissions
- [ ] Parts supprimées ; budget et soldes actualisés

**Back** : `DELETE …/expenses/:expenseId` — `expense_sharing` en cascade.

---

## SPLIT — Répartition des dépenses

### SPLIT-01 — Répartir équitablement une dépense

- [ ] Choisir les participants, méthode `equal`
- [ ] Arrondi à 2 décimales ; la somme des parts égale exactement la dépense

**Back** : `PUT …/expenses/:expenseId/shares` — gestion des centimes restants.

### SPLIT-02 — Définir des montants personnalisés

- [ ] Méthode `custom_amount` ; une part par personne, jamais négative
- [ ] Σ parts = montant converti ; aperçu

### SPLIT-03 — Répartir par nombre de parts

- [ ] Méthode `shares` ; `share_count` positif, 1 par défaut
- [ ] Répartition proportionnelle, arrondis réconciliés

### SPLIT-04 — Consulter la répartition d'une dépense

- [ ] Payeur, participants concernés, `share_amount`, méthode
- [ ] « Membre supprimé » pour les comptes anonymisés

**Back** : `GET …/expenses/:expenseId/shares` (jointure `expense_sharing` / `user`).

### SPLIT-05 — Consulter son solde dans le voyage

- [ ] Payé − dû + remboursements versés − reçus, dans la devise du voyage
- [ ] Positif, négatif ou nul clairement distingués ; actualisé après chaque opération

**Back** : `GET /api/trips/:tripId/balances` (`v_trip_balance`).
**⚠️** La vue part de `participation` : filtrer les membres `pending` / `declined` côté API.

---

## SETTLE — Remboursements entre amis

### SETTLE-01 — Enregistrer un remboursement

- [ ] Payeur (`payer_id`) ≠ bénéficiaire (`payee_id`), tous deux dans le voyage
- [ ] Montant > 0, date, moyen facultatif (`cash`, `transfer`, `payment_app`, `other`)
- [ ] Soldes actualisés

**Back** : `POST /api/trips/:tripId/settlements`.

### SETTLE-02 — Consulter les remboursements du voyage

- [ ] Liste chronologique : expéditeur, bénéficiaire, montant, date, moyen
- [ ] Historique conservé (anonymisé) pour les comptes supprimés

**Back** : `GET /api/trips/:tripId/settlements`.

### SETTLE-03 — Consulter les remboursements à effectuer

- [ ] Débiteurs et créditeurs identifiés, montants proposés « qui doit combien à qui »

**Back** : `GET …/settlements/suggestions` — **option produit** à valider (le SQL fournit les soldes, pas l'optimisation).

### SETTLE-04 — Corriger un remboursement

- [ ] Modifier montant, date ou moyen ; permissions ; montants valides ; soldes actualisés

**Back** : `PATCH …/settlements/:settlementId` — **option** à valider.

### SETTLE-05 — Annuler un remboursement erroné

- [ ] Confirmation ; permissions ; retiré du calcul des soldes

**Back** : `DELETE …/settlements/:settlementId` — **option** ; suppression ou audit à décider.

---

## Stratégie de tests

| Niveau | Outil | Contrôles prioritaires |
| --- | --- | --- |
| Unitaires | Vitest / Jest | Dates, mot de passe, calcul des répartitions, montants / enums, transfert d'organisateur |
| API / intégration | Supertest | Authentification, droits, FK, création voyage + participation en transaction, filtres, codes HTTP |
| Composants | React Testing Library | Formulaires des 4 types, validations, erreurs, filtres du planning |
| E2E | Cypress | Inscription → voyage → invitation → planning → dépense → répartition → remboursement |

**Résultat attendu** : un produit qui gère comptes, voyages, participations et un planning unifié alimenté par 4 tables. Les modules financiers s'ajoutent ensuite ; leur cohérence repose sur `v_trip_budget` et `v_trip_balance`.
