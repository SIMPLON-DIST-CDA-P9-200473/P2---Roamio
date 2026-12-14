# Modèle de données (MPD PostgreSQL)

> Sources : *Roamio_01 — User Stories* et *Roamio_02 — API prévisionnelle* (14/12/2026), alignés sur le script SQL transmis le 14/12/2026.
>
> ⚠️ Ce document est **reconstitué à partir des User Stories et de l'API**, pas du script SQL lui-même. Les colonnes listées sont celles citées dans ces documents ; la liste n'est pas exhaustive. **Le script SQL fait foi** : l'ajouter au dépôt (ex. `database/schema.sql`) et corriger ce fichier si besoin.

## Vue d'ensemble

Le MPD compte **11 tables et 2 vues**. Les documents en citent 10 :

```
user ──< participation >── trip
                            │
          ┌─────────┬───────┼──────────────┬──────────┐
          │         │       │              │          │
        meal   transport  accommodation  activity   expense ──< expense_sharing >── user
          ▲         ▲       ▲              ▲          │
          └─────────┴───────┴──────────────┘          │
             FK facultatives depuis expense           │
                                                      │
                            trip ──< settlement (payer_id, payee_id → user)
```

| Table | Rôle | Module |
| --- | --- | --- |
| `user` | Comptes utilisateurs | AUTH |
| `trip` | Voyages | TRIP |
| `participation` | Lien user ↔ trip : rôle et statut d'invitation | MEMBER |
| `meal` | Repas du planning | PLAN |
| `transport` | Transports du planning | PLAN |
| `accommodation` | Hébergements du planning | PLAN |
| `activity` | Activités de loisir / visites | PLAN |
| `expense` | Dépenses réelles | BUDG |
| `expense_sharing` | Parts de chaque participant dans une dépense | SPLIT |
| `settlement` | Remboursements entre participants | SETTLE |

| Vue | Rôle |
| --- | --- |
| `v_trip_budget` | `budget_total_amount`, `spent_amount`, `remaining_amount` par voyage |
| `v_trip_balance` | Solde de chaque participant : payé − dû + versé − reçu |

> **Changement par rapport à l'ancien modèle** : il n'existe plus de table `action` ni d'entité `activity` parente. Les 4 tables de planning sont **indépendantes** et reliées directement à `trip`. `activity` désigne seulement une activité de loisir.

## Tables

### `user`

| Colonne | Notes |
| --- | --- |
| `user_id` | UUID, `gen_random_uuid()` |
| `first_name`, `last_name` | Mis à `NULL` à la suppression |
| `user_email` | Unique ; mis à `NULL` à la suppression |
| `password_hash` | Jamais renvoyé par l'API ; mis à `NULL` à la suppression |
| `user_role` | `user` par défaut |
| `user_created_at` | `now()` |
| `user_is_deleted`, `user_deleted_at` | Suppression logique |

Contrainte `chk_user_deletion` : un compte supprimé a ses champs personnels à `NULL`. Le `user_id` est conservé pour les FK ; l'interface affiche « Membre supprimé ».

### `trip`

| Colonne | Notes |
| --- | --- |
| `trip_id` | UUID |
| `trip_name`, `trip_destination` | Obligatoires |
| `trip_start_date`, `trip_end_date` | CHECK fin ≥ début |
| `trip_description` | Facultatif |
| `trip_currency` | `EUR` par défaut |
| `budget_total_amount` | **Nullable** ; ≥ 0 si présent |
| `trip_duration` | **GENERATED STORED**, lecture seule |
| `created_by` | FK `user` |

Suppression d'un voyage : `ON DELETE CASCADE` sur participations, planning, dépenses, parts et remboursements.

### `participation`

| Colonne | Notes |
| --- | --- |
| `user_id`, `trip_id` | `UNIQUE(user_id, trip_id)` |
| `trip_role` | `organizer` \| `member` |
| `invitation_status` | `pending` \| `accepted` \| `declined` |
| `joined_at` | Obligatoire si `accepted`, `NULL` sinon (`chk_participation_joined`) |

### Tables de planning

Colonnes communes à chaque table (préfixées par le nom de la table) : nom, dates de début/fin, lieu, description, lien (URL vérifiée), prix estimé, base de prix (`per_person` / total), réservé (booléen), référence de réservation, `trip_id`, `created_by`, `updated_by`.

| Table | Spécificités |
| --- | --- |
| `meal` | `meal_type` ∈ `breakfast`, `lunch`, `dinner` ; `meal_start` obligatoire ; CHECK `meal_end ≥ meal_start` |
| `transport` | `transport_mode` ∈ `plane`, `train`, `bus`, `car`, `carpool`, `ferry`, `other` ; lieux de départ et d'arrivée ; `transport_departure_time` obligatoire, `transport_arrival_time` nullable ; **TIMESTAMPTZ** (fuseaux) ; `transport_carrier`, `transport_number` ; `transport_seats_available` ≥ 1 seulement pour `car` / `carpool` |
| `accommodation` | `accommodation_type` ∈ `hotel`, `rental`, `hostel`, `camping`, `host`, `other` ; `accommodation_location` obligatoire ; début et fin obligatoires (fin ≥ début) ; `accommodation_nb_beds`, téléphone ; `accommodation_nb_nights` **GENERATED STORED** |
| `activity` | `activity_name`, `activity_start` obligatoires ; `activity_category` nullable ∈ `visit`, `culture`, `sport`, `nature`, `nightlife`, `relaxation`, `other` |

### `expense`

| Colonne | Notes |
| --- | --- |
| `expense_label`, `expense_amount` | Montant > 0 |
| `expense_currency`, `expense_exchange_rate` | MVP : devise du voyage, taux = 1 |
| `expense_converted_amount` | **GENERATED STORED** |
| `expense_category` | `transport`, `accommodation`, `meal`, `activity`, `groceries`, `other` |
| `expense_date` | |
| `expense_split_method` | `equal`, `custom_amount`, `shares` |
| `paid_by` | FK `user` |
| `trip_id` | FK `trip` |
| `meal_id`, `transport_id`, `accommodation_id`, `activity_id` | FK facultatives, `ON DELETE SET NULL` ; `num_nonnulls(...) <= 1` |

### `expense_sharing`

| Colonne | Notes |
| --- | --- |
| `expense_id` | FK, `ON DELETE CASCADE` |
| `user_id` | Unique par dépense |
| `share_amount` | Σ = `expense_converted_amount` (contrôle Backend) |
| `share_count` | Pour la méthode `shares` |

### `settlement`

| Colonne | Notes |
| --- | --- |
| `payer_id`, `payee_id` | FK `user` ; CHECK `distinct_users` |
| `settlement_amount` | > 0 |
| `settlement_date` | |
| `settlement_method` | Facultatif ∈ `cash`, `transfer`, `payment_app`, `other` |
| `trip_id` | FK `trip` |

## Points à arbitrer

- **Transfert d'organisateur (MEMBER-08)** : la règle « première personne invitée » demande une date d'invitation. Le SQL n'a que `joined_at` (date d'acceptation). Ajouter `invited_at` ou trier par `joined_at`.
- **Pas de trigger de transfert** : le transfert d'organisateur et l'anonymisation de compte sont à coder dans le Backend, en transaction.
- **`v_trip_balance`** part de `participation` : elle peut renvoyer des membres `pending` / `declined` si l'API ne filtre pas.
- **Multidevise** : les colonnes existent mais l'interface de conversion (BUDG-04) est hors MVP.
- **Permissions** d'édition / suppression des éléments, dépenses et remboursements : à décider.
- **11ᵉ table** : non citée dans les documents ; à vérifier dans le script SQL.
