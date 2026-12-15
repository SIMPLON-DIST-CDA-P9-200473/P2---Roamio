# API REST prévisionnelle

> Source : *Roamio_02 — Documentation prévisionnelle de l'API REST* (14/12/2026).
> Backend Node.js / Express · PostgreSQL.
>
> ⚠️ **Prévisionnel.** Les chemins, structures de réponse et règles d'autorisation sont des propositions à valider avec l'équipe et les formateurs. Seules les contraintes notées « SQL » sont imposées par le schéma.

## 1. Conventions

- Base : `/api` ; JSON UTF-8.
- Identifiants : UUID PostgreSQL générés par `gen_random_uuid()`.
- Authentification : session ou jeton (**à choisir**). Les routes privées exigent un utilisateur actif et, pour un voyage, une participation acceptée.
- Codes de succès : `200` lecture / modification · `201` création · `204` suppression.
- Codes d'erreur : `400` requête invalide · `401` non authentifié · `403` interdit · `404` introuvable · `409` conflit · `422` validation.
- **Lecture seule** : colonnes générées (`trip_duration`, `accommodation_nb_nights`, `expense_converted_amount`) et vues (`v_trip_budget`, `v_trip_balance`). Ne jamais les écrire.
- Écritures composées (dépense + répartition, changement de rôle, création voyage + participation) : **en transaction**.
- Le planning repose sur 4 ressources indépendantes (`meal`, `transport`, `accommodation`, `activity`) liées à `trip`. Les routes `/planning` les fusionnent.

### Format d'erreur proposé

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Les données sont invalides.",
    "fields": { "trip_end_date": "La fin précède le début." }
  }
}
```

## 2. Vue d'ensemble

| Module | Nb endpoints | Méthodes |
| --- | --- | --- |
| [AUTH](#auth--authentification-et-profil) | 6 | GET, PATCH, POST |
| [TRIP](#trip--voyages) | 6 | DELETE, GET, PATCH, POST |
| [MEMBER](#member--participants-et-invitations) | 7 | DELETE, GET, PATCH, POST |
| [PLAN](#plan--planning) | 17 | DELETE, GET, PATCH, POST |
| [BUDG](#budg--budget-et-dépenses) | 8 | DELETE, GET, PATCH, POST |
| [SPLIT](#split--répartition) | 3 | GET, PUT |
| [SETTLE](#settle--remboursements) | 5 | DELETE, GET, PATCH, POST |

`?` = champ facultatif.

## AUTH — Authentification et profil

| Méthode | Route | US | Entrée | Réponse | Règles |
| --- | --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | AUTH-01 | `first_name`, `last_name`, `user_email`, `password` | `201` user public (sans `password_hash`) | `user_role=user` ; e-mail unique ; mot de passe haché |
| POST | `/api/auth/login` | AUTH-02 | `user_email`, `password` | `200` user + session/token | Refuser `user_is_deleted=true` |
| POST | `/api/auth/logout` | AUTH-05 | session / token | `204` | Dépend du mode d'auth retenu |
| GET | `/api/users/me` | AUTH-03 | — | `200` user public | Authentifié |
| PATCH | `/api/users/me` | AUTH-04 | `first_name?`, `last_name?`, `user_email?` | `200` user public | E-mail unique |
| PATCH | `/api/users/me/deletion` | AUTH-08 | confirmation | `204` | Champs personnels à `NULL` ; traiter les participations ; transfert d'organisateur |

## TRIP — Voyages

| Méthode | Route | US | Entrée | Réponse | Règles |
| --- | --- | --- | --- | --- | --- |
| POST | `/api/trips` | TRIP-01 | `trip_name`, `trip_destination`, `trip_start_date`, `trip_end_date` ; `trip_description?`, `trip_currency?`, `budget_total_amount?` | `201` trip + participation | `created_by` ; transaction ; CHECK dates |
| GET | `/api/trips` | TRIP-02 | — | `200` liste | Participations `accepted` de l'utilisateur |
| GET | `/api/trips/:tripId` | TRIP-03 | — | `200` trip + `trip_duration` | Durée générée par SQL |
| PATCH | `/api/trips/:tripId` | TRIP-04 | champs modifiables de trip | `200` trip | Organisateur ; vérifier les éléments hors des nouvelles dates |
| DELETE | `/api/trips/:tripId` | TRIP-05 | — | `204` | Organisateur ; suppression en cascade ; confirmation |
| GET | `/api/trips/:tripId/summary` | TRIP-07 | — | `200` participants, planning, budget | Agrège les 4 tables de planning + `v_trip_budget` |

## MEMBER — Participants et invitations

| Méthode | Route | US | Entrée | Réponse | Règles |
| --- | --- | --- | --- | --- | --- |
| POST | `/api/trips/:tripId/invitations` | MEMBER-01 | `user_email` | `201` participation `pending` | Organisateur ; `UNIQUE(user_id, trip_id)` |
| GET | `/api/invitations` | MEMBER-02 | `?status=pending` | `200` invitations | Utilisateur connecté |
| PATCH | `/api/invitations/:participationId/accept` | MEMBER-03 | — | `200` `accepted` + `joined_at` | `joined_at` obligatoire si `accepted` (`chk_participation_joined`) |
| PATCH | `/api/invitations/:participationId/decline` | MEMBER-04 | — | `200` `declined` | `joined_at = NULL` |
| GET | `/api/trips/:tripId/participants` | MEMBER-05, 06 | — | `200` user public + `trip_role` | `accepted` uniquement |
| DELETE | `/api/trips/:tripId/participants/:userId` | MEMBER-07 | — | `204` | Organisateur ; protéger l'historique financier |
| POST | `/api/trips/:tripId/leave` | MEMBER-07, 08 | — | `204` | Transfert si organisateur ; choix du successeur |

## PLAN — Planning

### Vue fusionnée

| Méthode | Route | US | Entrée | Réponse | Règles |
| --- | --- | --- | --- | --- | --- |
| GET | `/api/trips/:tripId/planning` | PLAN-01, 10 | `?date=YYYY-MM-DD&type=meal\|transport\|accommodation\|activity` | `200` `[{ type, id, start, end, … }]` | Agrège les 4 tables ; tri chronologique ; fuseaux des transports |

### CRUD par type

Les 4 ressources partagent le même schéma de routes, avec `{resource}` ∈ `meals`, `transports`, `accommodations`, `activities` :

| Méthode | Route | US | Réponse | Règles |
| --- | --- | --- | --- | --- |
| POST | `/api/trips/:tripId/{resource}` | PLAN-02 + PLAN-03/04/05/06 | `201` | `created_by` ; dates dans celles du voyage |
| GET | `/api/trips/:tripId/{resource}/:itemId` | PLAN-07 | `200` | `trip_id` vérifié |
| PATCH | `/api/trips/:tripId/{resource}/:itemId` | PLAN-08 | `200` | `updated_by` ; CHECK SQL |
| DELETE | `/api/trips/:tripId/{resource}/:itemId` | PLAN-09 | `204` | FK des dépenses liées → `SET NULL` |

Champs d'entrée à la création :

| Ressource | Obligatoires | Facultatifs |
| --- | --- | --- |
| `meals` | `meal_name`, `meal_type`, `meal_start` | `meal_end`, `meal_location`, `meal_description`, `meal_link`, `meal_estimated_price`, `meal_price_basis`, `meal_is_booked`, `meal_booking_reference` |
| `transports` | `transport_name`, `transport_mode`, `transport_departure_place`, `transport_departure_time`, `transport_arrival_place` | `transport_arrival_time`, `transport_carrier`, `transport_number`, `transport_seats_available`, description, lien, prix estimé, base de prix, réservation, référence |
| `accommodations` | `accommodation_name`, `accommodation_type`, `accommodation_start`, `accommodation_end`, `accommodation_location` | `accommodation_nb_beds`, téléphone, description, lien, prix estimé, base de prix, réservation, référence |
| `activities` | `activity_name`, `activity_start` | `activity_category`, `activity_end`, `activity_location`, description, lien, prix estimé, base de prix, réservation, référence |

> Les noms exacts des colonnes « description / lien / prix / réservation » suivent le préfixe de la table (`meal_*`, `transport_*`…). À aligner sur le script SQL.

## BUDG — Budget et dépenses

| Méthode | Route | US | Entrée | Réponse | Règles |
| --- | --- | --- | --- | --- | --- |
| GET | `/api/trips/:tripId/budget` | BUDG-05 | — | `200` `budget_total_amount`, `spent_amount`, `remaining_amount` | Lecture de `v_trip_budget` ; budget peut être `NULL` |
| PATCH | `/api/trips/:tripId/budget` | BUDG-01 | `budget_total_amount` (≥ 0 ou `null`) | `200` budget | Organisateur |
| POST | `/api/trips/:tripId/expenses` | BUDG-02, 03 | `expense_label`, `expense_amount`, `expense_category`, `expense_date`, `paid_by` ; élément lié ? ; `shares[]` | `201` expense + shares | MVP : `expense_currency = trip_currency`, `exchange_rate = 1` ; au plus 1 FK d'élément non nulle |
| GET | `/api/trips/:tripId/expenses` | BUDG-06 | `?category=…` | `200` dépenses | Montant converti généré |
| GET | `/api/trips/:tripId/expenses/summary` | BUDG-06 | — | `200` totaux par catégorie | Somme de `expense_converted_amount` |
| GET | `/api/trips/:tripId/expenses/:expenseId` | BUDG-06 | — | `200` expense + shares | Participant autorisé |
| PATCH | `/api/trips/:tripId/expenses/:expenseId` | BUDG-07 | champs métier + `shares[]?` | `200` expense | Recalcul ; vérifier le total des parts |
| DELETE | `/api/trips/:tripId/expenses/:expenseId` | BUDG-08 | — | `204` | `expense_sharing` supprimé en cascade |

## SPLIT — Répartition

| Méthode | Route | US | Entrée | Réponse | Règles |
| --- | --- | --- | --- | --- | --- |
| PUT | `/api/trips/:tripId/expenses/:expenseId/shares` | SPLIT-01, 02, 03 | `expense_split_method`, `shares[{ user_id, share_count?, share_amount? }]` | `200` parts calculées | Σ parts = `expense_converted_amount` ; un `user_id` unique par dépense |
| GET | `/api/trips/:tripId/expenses/:expenseId/shares` | SPLIT-04 | — | `200` parts + user | Vérifier le voyage |
| GET | `/api/trips/:tripId/balances` | SPLIT-05 | — | `200` `user_id`, `balance` | `v_trip_balance` ; filtrage des participations à définir |

## SETTLE — Remboursements

| Méthode | Route | US | Entrée | Réponse | Règles |
| --- | --- | --- | --- | --- | --- |
| POST | `/api/trips/:tripId/settlements` | SETTLE-01 | `payer_id`, `payee_id`, `settlement_amount`, `settlement_date`, `settlement_method?` | `201` settlement | `payer_id ≠ payee_id` ; tous deux dans le voyage |
| GET | `/api/trips/:tripId/settlements` | SETTLE-02 | — | `200` liste | Payeur et bénéficiaire identifiés |
| GET | `/api/trips/:tripId/settlements/suggestions` | SETTLE-03 | — | `200` transferts proposés | **Option** : algorithme hors SQL |
| PATCH | `/api/trips/:tripId/settlements/:settlementId` | SETTLE-04 | montant ?, date ?, moyen ? | `200` settlement | **Option** : autorisations à décider |
| DELETE | `/api/trips/:tripId/settlements/:settlementId` | SETTLE-05 | — | `204` | **Option** : suppression ou audit à décider |

## 3. Exemples de contrats JSON

Exemples indicatifs (valeurs fictives), non définis par le SQL.

**Créer un voyage** — `POST /api/trips`

```json
{
  "trip_name": "Week-end à Rome",
  "trip_destination": "Rome",
  "trip_start_date": "2027-05-10",
  "trip_end_date": "2027-05-13",
  "trip_currency": "EUR",
  "budget_total_amount": 600.00
}
```

**Créer un repas** — `POST /api/trips/:tripId/meals`

```json
{
  "meal_name": "Dîner en ville",
  "meal_type": "dinner",
  "meal_start": "2027-05-10T20:00:00",
  "meal_price_basis": "per_person",
  "meal_estimated_price": 25.00
}
```

**Créer un transport** — `POST /api/trips/:tripId/transports`

```json
{
  "transport_name": "Train aller",
  "transport_mode": "train",
  "transport_departure_place": "Paris",
  "transport_departure_time": "2027-05-10T08:30:00+02:00",
  "transport_arrival_place": "Rome",
  "transport_arrival_time": "2027-05-10T19:00:00+02:00"
}
```

**Créer un remboursement** — `POST /api/trips/:tripId/settlements`

```json
{
  "payer_id": "<uuid-payeur>",
  "payee_id": "<uuid-beneficiaire>",
  "settlement_amount": 30.00,
  "settlement_date": "2027-05-12",
  "settlement_method": "transfer"
}
```

## 4. Règles d'intégrité à coder côté Backend

Le SQL ne les garantit pas :

- Un voyage garde **toujours un organisateur actif** ; transfert en transaction au départ ou à la suppression de l'organisateur.
- Participants, payeurs, bénéficiaires et parts appartiennent **au même voyage**.
- Les dates des éléments de planning sont **comprises dans celles du voyage** (contrôle intertables).
- `Σ share_amount = expense_converted_amount`, en transaction, y compris après modification d'une dépense.
- Pas d'écriture dans les colonnes générées ni dans les vues.
- Respecter l'anonymisation de `user` et anticiper les `ON DELETE CASCADE` / `SET NULL` sur les données financières.

## 5. Tests de contrat API

- [ ] Requêtes authentifiées et non authentifiées → `401` / `403`
- [ ] UUID invalides, ressources absentes, voyages non accessibles → `400` / `404`
- [ ] Enums, dates, montants et URL invalides → `422`
- [ ] Conflit d'e-mail, invitation déjà existante → `409`
- [ ] Création / suppression d'éléments de planning et conservation des dépenses liées (`ON DELETE SET NULL`)
- [ ] Calculs de `v_trip_budget` et `v_trip_balance`, arrondis, effet des remboursements
