-- ============================================================================
-- ROAMIO - Migration 001 : initialisation du schema PostgreSQL
-- Source : MPD fourni par l'equipe, adapte pour la table MEMBER.
-- PostgreSQL 13+ (environnement Roamio : PostgreSQL 19)
--
-- Base cible : roamio | Schema : public
-- A executer UNE SEULE FOIS sur une base vierge.
-- Ce fichier ne contient aucun DROP et ne supprime aucune donnee.
--
-- La table user est renommee member. Les noms de colonnes user_id,
-- user_email, user_role, etc. sont conserves pour respecter le MPD fourni.
-- Les FK vers l'ancienne table user referencent maintenant member(user_id).
-- ============================================================================

BEGIN;
SET LOCAL search_path TO public;

--  1. MEMBER — Compte utilisateur
--  Suppression = anonymisation : la ligne reste pour l'historique,
--  les données personnelles sont effacées, affichage « Membre supprimé ».
-- ---------------------------------------------------------------------

CREATE TABLE member (
    user_id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name       VARCHAR(100),
    last_name        VARCHAR(100),
    user_email       VARCHAR(254),
    password_hash    VARCHAR(255),
    user_role        VARCHAR(20)  NOT NULL DEFAULT 'user',
    user_created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    user_is_deleted  BOOLEAN      NOT NULL DEFAULT FALSE,
    user_deleted_at  TIMESTAMPTZ,
    CONSTRAINT uq_member_email
        UNIQUE (user_email),
    CONSTRAINT chk_member_role
        CHECK (user_role IN ('user', 'admin')),
    CONSTRAINT chk_member_email_format
        CHECK (user_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
    -- Compte actif : tout est renseigné. Compte supprimé : tout est effacé.
    CONSTRAINT chk_member_deletion
        CHECK (
            (    NOT user_is_deleted
             AND user_deleted_at IS NULL
             AND first_name      IS NOT NULL
             AND last_name       IS NOT NULL
             AND user_email      IS NOT NULL
             AND password_hash   IS NOT NULL)
         OR (    user_is_deleted
             AND user_deleted_at IS NOT NULL
             AND first_name      IS NULL
             AND last_name       IS NULL
             AND user_email      IS NULL
             AND password_hash   IS NULL)
        )
);

-- ---------------------------------------------------------------------
--  2. TRIP — Voyage (le budget, unique par voyage, y est intégré)
-- ---------------------------------------------------------------------

CREATE TABLE trip (
    trip_id              UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_name            VARCHAR(150)  NOT NULL,
    trip_destination     VARCHAR(250)  NOT NULL,
    trip_description     VARCHAR(2000),
    trip_start_date      DATE          NOT NULL,
    trip_end_date        DATE          NOT NULL,
    trip_duration        INTEGER
        GENERATED ALWAYS AS (trip_end_date - trip_start_date + 1) STORED,
    trip_currency        CHAR(3)       NOT NULL DEFAULT 'EUR',
    budget_total_amount  NUMERIC(10,2),
    trip_created_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),
    created_by           UUID          NOT NULL,
    CONSTRAINT chk_trip_dates
        CHECK (trip_end_date >= trip_start_date),
    CONSTRAINT chk_trip_currency
        CHECK (trip_currency ~ '^[A-Z]{3}$'),
    CONSTRAINT chk_trip_budget
        CHECK (budget_total_amount >= 0),
    CONSTRAINT fk_trip_created_by
        FOREIGN KEY (created_by) REFERENCES member(user_id)
        ON DELETE RESTRICT
);

-- ---------------------------------------------------------------------
--  3. PARTICIPATION — Ami dans un voyage
-- ---------------------------------------------------------------------

CREATE TABLE participation (
    participation_id   UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_role          VARCHAR(20)  NOT NULL DEFAULT 'member',
    invitation_status  VARCHAR(20)  NOT NULL DEFAULT 'pending',
    joined_at          TIMESTAMPTZ,
    user_id            UUID         NOT NULL,
    trip_id            UUID         NOT NULL,
    CONSTRAINT uq_participation_user_trip
        UNIQUE (user_id, trip_id),
    CONSTRAINT chk_participation_role
        CHECK (trip_role IN ('organizer', 'member')),
    CONSTRAINT chk_participation_status
        CHECK (invitation_status IN ('pending', 'accepted', 'declined')),
    -- Date d'arrivée renseignée si et seulement si l'invitation est acceptée
    CONSTRAINT chk_participation_joined
        CHECK ((invitation_status = 'accepted') = (joined_at IS NOT NULL)),
    CONSTRAINT fk_participation_user
        FOREIGN KEY (user_id) REFERENCES member(user_id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_participation_trip
        FOREIGN KEY (trip_id) REFERENCES trip(trip_id)
        ON DELETE CASCADE
);

-- ---------------------------------------------------------------------
--  4. Éléments du programme : MEAL, TRANSPORT, ACCOMMODATION, ACTIVITY
--  Données communes : nom, description, dates, lieu, lien, prix estimé,
--  base du prix, réservation. Heures locales du lieu (TIMESTAMP), sauf
--  transport en TIMESTAMPTZ (départ et arrivée dans deux fuseaux).
-- ---------------------------------------------------------------------
-- 4.1 MEAL — Repas

CREATE TABLE meal (
    meal_id                 UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    meal_name               VARCHAR(250)   NOT NULL,
    meal_type               VARCHAR(20)    NOT NULL,
    meal_description        VARCHAR(1000),
    meal_start              TIMESTAMP      NOT NULL,
    meal_end                TIMESTAMP,
    meal_location           VARCHAR(250),
    meal_link               VARCHAR(2048),
    meal_estimated_price    NUMERIC(10,2),
    meal_price_basis        VARCHAR(20)    NOT NULL DEFAULT 'per_person',
    meal_is_booked          BOOLEAN        NOT NULL DEFAULT FALSE,
    meal_booking_reference  VARCHAR(100),
    trip_id                 UUID           NOT NULL,
    created_by              UUID           NOT NULL,
    updated_by              UUID,
    CONSTRAINT chk_meal_type
        CHECK (meal_type IN ('breakfast', 'lunch', 'dinner')),
    CONSTRAINT chk_meal_dates
        CHECK (meal_end >= meal_start),
    CONSTRAINT chk_meal_link
        CHECK (meal_link ~* '^https?://'),
    CONSTRAINT chk_meal_price
        CHECK (meal_estimated_price >= 0),
    CONSTRAINT chk_meal_price_basis
        CHECK (meal_price_basis IN ('per_person', 'total')),
    CONSTRAINT fk_meal_trip
        FOREIGN KEY (trip_id) REFERENCES trip(trip_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_meal_created_by
        FOREIGN KEY (created_by) REFERENCES member(user_id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_meal_updated_by
        FOREIGN KEY (updated_by) REFERENCES member(user_id)
        ON DELETE SET NULL
);

-- 4.2 TRANSPORT

CREATE TABLE transport (
    transport_id                 UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    transport_name               VARCHAR(250)   NOT NULL,
    transport_mode               VARCHAR(20)    NOT NULL,
    transport_description        VARCHAR(1000),
    transport_departure_place    VARCHAR(250)   NOT NULL,
    transport_departure_time     TIMESTAMPTZ    NOT NULL,
    transport_arrival_place      VARCHAR(250)   NOT NULL,
    transport_arrival_time       TIMESTAMPTZ,
    transport_carrier            VARCHAR(100),
    transport_number             VARCHAR(20),
    transport_seats_available    SMALLINT,
    transport_link               VARCHAR(2048),
    transport_estimated_price    NUMERIC(10,2),
    transport_price_basis        VARCHAR(20)    NOT NULL DEFAULT 'per_person',
    transport_is_booked          BOOLEAN        NOT NULL DEFAULT FALSE,
    transport_booking_reference  VARCHAR(100),
    trip_id                      UUID           NOT NULL,
    created_by                   UUID           NOT NULL,
    updated_by                   UUID,
    CONSTRAINT chk_transport_mode
        CHECK (transport_mode IN ('plane', 'train', 'bus', 'car', 'carpool', 'ferry', 'other')),
    CONSTRAINT chk_transport_dates
        CHECK (transport_arrival_time >= transport_departure_time),
    CONSTRAINT chk_transport_seats
        CHECK (transport_seats_available >= 1
               AND transport_mode IN ('car', 'carpool')),
    CONSTRAINT chk_transport_link
        CHECK (transport_link ~* '^https?://'),
    CONSTRAINT chk_transport_price
        CHECK (transport_estimated_price >= 0),
    CONSTRAINT chk_transport_price_basis
        CHECK (transport_price_basis IN ('per_person', 'total')),
    CONSTRAINT fk_transport_trip
        FOREIGN KEY (trip_id) REFERENCES trip(trip_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_transport_created_by
        FOREIGN KEY (created_by) REFERENCES member(user_id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_transport_updated_by
        FOREIGN KEY (updated_by) REFERENCES member(user_id)
        ON DELETE SET NULL
);

-- 4.3 ACCOMMODATION — Logement

CREATE TABLE accommodation (
    accommodation_id                 UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    accommodation_name               VARCHAR(250)   NOT NULL,
    accommodation_type               VARCHAR(20)    NOT NULL,
    accommodation_description        VARCHAR(1000),
    accommodation_start              TIMESTAMP      NOT NULL,
    accommodation_end                TIMESTAMP      NOT NULL,
    accommodation_nb_nights          INTEGER
        GENERATED ALWAYS AS (accommodation_end::date - accommodation_start::date) STORED,
    accommodation_location           VARCHAR(250)   NOT NULL,
    accommodation_nb_beds            SMALLINT,
    accommodation_contact_phone      VARCHAR(20),
    accommodation_link               VARCHAR(2048),
    accommodation_estimated_price    NUMERIC(10,2),
    accommodation_price_basis        VARCHAR(20)    NOT NULL DEFAULT 'per_person',
    accommodation_is_booked          BOOLEAN        NOT NULL DEFAULT FALSE,
    accommodation_booking_reference  VARCHAR(100),
    trip_id                          UUID           NOT NULL,
    created_by                       UUID           NOT NULL,
    updated_by                       UUID,
    CONSTRAINT chk_accommodation_type
        CHECK (accommodation_type IN ('hotel', 'rental', 'hostel', 'camping', 'host', 'other')),
    CONSTRAINT chk_accommodation_dates
        CHECK (accommodation_end >= accommodation_start),
    CONSTRAINT chk_accommodation_beds
        CHECK (accommodation_nb_beds >= 1),
    CONSTRAINT chk_accommodation_link
        CHECK (accommodation_link ~* '^https?://'),
    CONSTRAINT chk_accommodation_price
        CHECK (accommodation_estimated_price >= 0),
    CONSTRAINT chk_accommodation_price_basis
        CHECK (accommodation_price_basis IN ('per_person', 'total')),
    CONSTRAINT fk_accommodation_trip
        FOREIGN KEY (trip_id) REFERENCES trip(trip_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_accommodation_created_by
        FOREIGN KEY (created_by) REFERENCES member(user_id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_accommodation_updated_by
        FOREIGN KEY (updated_by) REFERENCES member(user_id)
        ON DELETE SET NULL
);

-- 4.4 ACTIVITY — Activité

CREATE TABLE activity (
    activity_id                 UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    activity_name               VARCHAR(250)   NOT NULL,
    activity_category           VARCHAR(20),
    activity_description        VARCHAR(1000),
    activity_start              TIMESTAMP      NOT NULL,
    activity_end                TIMESTAMP,
    activity_location           VARCHAR(250),
    activity_link               VARCHAR(2048),
    activity_estimated_price    NUMERIC(10,2),
    activity_price_basis        VARCHAR(20)    NOT NULL DEFAULT 'per_person',
    activity_is_booked          BOOLEAN        NOT NULL DEFAULT FALSE,
    activity_booking_reference  VARCHAR(100),
    trip_id                     UUID           NOT NULL,
    created_by                  UUID           NOT NULL,
    updated_by                  UUID,
    CONSTRAINT chk_activity_category
        CHECK (activity_category IN ('visit', 'culture', 'sport', 'nature', 'nightlife', 'relaxation', 'other')),
    CONSTRAINT chk_activity_dates
        CHECK (activity_end >= activity_start),
    CONSTRAINT chk_activity_link
        CHECK (activity_link ~* '^https?://'),
    CONSTRAINT chk_activity_price
        CHECK (activity_estimated_price >= 0),
    CONSTRAINT chk_activity_price_basis
        CHECK (activity_price_basis IN ('per_person', 'total')),
    CONSTRAINT fk_activity_trip
        FOREIGN KEY (trip_id) REFERENCES trip(trip_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_activity_created_by
        FOREIGN KEY (created_by) REFERENCES member(user_id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_activity_updated_by
        FOREIGN KEY (updated_by) REFERENCES member(user_id)
        ON DELETE SET NULL
);

-- ---------------------------------------------------------------------
--  5. EXPENSE — Dépense (montant réellement payé)
-- ---------------------------------------------------------------------

CREATE TABLE expense (
    expense_id                UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    expense_label             VARCHAR(150)   NOT NULL,
    expense_category          VARCHAR(20)    NOT NULL,
    expense_amount            NUMERIC(10,2)  NOT NULL,
    expense_currency          CHAR(3)        NOT NULL,
    expense_exchange_rate     NUMERIC(12,6)  NOT NULL DEFAULT 1,
    expense_converted_amount  NUMERIC(10,2)
        GENERATED ALWAYS AS (ROUND(expense_amount * expense_exchange_rate, 2)) STORED,
    expense_date              DATE           NOT NULL,
    expense_split_method      VARCHAR(20)    NOT NULL DEFAULT 'equal',
    expense_created_at        TIMESTAMPTZ    NOT NULL DEFAULT now(),
    paid_by                   UUID           NOT NULL,
    trip_id                   UUID           NOT NULL,
    -- Lien facultatif vers un élément du programme (un seul au maximum)
    meal_id                   UUID,
    transport_id              UUID,
    accommodation_id          UUID,
    activity_id               UUID,
    CONSTRAINT chk_expense_category
        CHECK (expense_category IN ('transport', 'accommodation', 'meal', 'activity', 'groceries', 'other')),
    CONSTRAINT chk_expense_amount
        CHECK (expense_amount > 0),
    CONSTRAINT chk_expense_currency
        CHECK (expense_currency ~ '^[A-Z]{3}$'),
    CONSTRAINT chk_expense_rate
        CHECK (expense_exchange_rate > 0),
    CONSTRAINT chk_expense_split_method
        CHECK (expense_split_method IN ('equal', 'custom_amount', 'shares')),
    CONSTRAINT chk_expense_single_item
        CHECK (num_nonnulls(meal_id, transport_id, accommodation_id, activity_id) <= 1),
    CONSTRAINT fk_expense_paid_by
        FOREIGN KEY (paid_by) REFERENCES member(user_id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_expense_trip
        FOREIGN KEY (trip_id) REFERENCES trip(trip_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_expense_meal
        FOREIGN KEY (meal_id) REFERENCES meal(meal_id)
        ON DELETE SET NULL,
    CONSTRAINT fk_expense_transport
        FOREIGN KEY (transport_id) REFERENCES transport(transport_id)
        ON DELETE SET NULL,
    CONSTRAINT fk_expense_accommodation
        FOREIGN KEY (accommodation_id) REFERENCES accommodation(accommodation_id)
        ON DELETE SET NULL,
    CONSTRAINT fk_expense_activity
        FOREIGN KEY (activity_id) REFERENCES activity(activity_id)
        ON DELETE SET NULL
);

-- ---------------------------------------------------------------------
--  6. EXPENSE_SHARING — Part d'un ami dans une dépense
--  Les parts sont en devise du voyage ; leur somme = converted_amount
--  (contrôlé par l'application, au moment de l'enregistrement).
-- ---------------------------------------------------------------------

CREATE TABLE expense_sharing (
    expense_sharing_id  UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    share_count         INTEGER        NOT NULL DEFAULT 1,
    share_amount        NUMERIC(10,2)  NOT NULL,
    user_id             UUID           NOT NULL,
    expense_id          UUID           NOT NULL,
    CONSTRAINT uq_expense_sharing_user_expense
        UNIQUE (user_id, expense_id),
    CONSTRAINT chk_expense_sharing_count
        CHECK (share_count > 0),
    CONSTRAINT chk_expense_sharing_amount
        CHECK (share_amount >= 0),
    CONSTRAINT fk_expense_sharing_user
        FOREIGN KEY (user_id) REFERENCES member(user_id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_expense_sharing_expense
        FOREIGN KEY (expense_id) REFERENCES expense(expense_id)
        ON DELETE CASCADE
);

-- ---------------------------------------------------------------------
--  7. SETTLEMENT — Remboursement entre amis
-- ---------------------------------------------------------------------

CREATE TABLE settlement (
    settlement_id          UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    settlement_amount      NUMERIC(10,2)  NOT NULL,
    settlement_date        DATE           NOT NULL,
    settlement_method      VARCHAR(20),
    settlement_created_at  TIMESTAMPTZ    NOT NULL DEFAULT now(),
    payer_id               UUID           NOT NULL,
    payee_id               UUID           NOT NULL,
    trip_id                UUID           NOT NULL,
    CONSTRAINT chk_settlement_amount
        CHECK (settlement_amount > 0),
    CONSTRAINT chk_settlement_method
        CHECK (settlement_method IN ('cash', 'transfer', 'payment_app', 'other')),
    CONSTRAINT chk_settlement_distinct_users
        CHECK (payer_id <> payee_id),
    CONSTRAINT fk_settlement_payer
        FOREIGN KEY (payer_id) REFERENCES member(user_id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_settlement_payee
        FOREIGN KEY (payee_id) REFERENCES member(user_id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_settlement_trip
        FOREIGN KEY (trip_id) REFERENCES trip(trip_id)
        ON DELETE CASCADE
);

-- ---------------------------------------------------------------------

--  8. Index sur les clés étrangères (PostgreSQL ne les crée pas seul)
-- ---------------------------------------------------------------------
CREATE INDEX idx_trip_created_by          ON trip (created_by);
CREATE INDEX idx_participation_trip       ON participation (trip_id);
CREATE INDEX idx_meal_trip                ON meal (trip_id);
CREATE INDEX idx_transport_trip           ON transport (trip_id);
CREATE INDEX idx_accommodation_trip       ON accommodation (trip_id);
CREATE INDEX idx_activity_trip            ON activity (trip_id);
CREATE INDEX idx_expense_trip             ON expense (trip_id);
CREATE INDEX idx_expense_paid_by          ON expense (paid_by);
CREATE INDEX idx_expense_sharing_expense  ON expense_sharing (expense_id);
CREATE INDEX idx_settlement_trip          ON settlement (trip_id);

-- ---------------------------------------------------------------------

--  9. Vues : données calculées, non stockées
-- ---------------------------------------------------------------------
-- Budget restant = budget total − somme des dépenses du voyage

CREATE VIEW v_trip_budget AS
SELECT
    t.trip_id,
    t.trip_name,
    t.trip_currency,
    t.budget_total_amount,
    COALESCE(SUM(e.expense_converted_amount), 0)                          AS spent_amount,
    t.budget_total_amount - COALESCE(SUM(e.expense_converted_amount), 0)  AS remaining_amount
FROM trip t
LEFT JOIN expense e ON e.trip_id = t.trip_id
GROUP BY t.trip_id;

-- Solde d'un ami = dépenses payées − parts dues
--                + remboursements versés − remboursements reçus
-- Positif : on lui doit de l'argent. Négatif : il doit de l'argent.

CREATE VIEW v_trip_balance AS
SELECT
    p.trip_id,
    p.user_id,
    COALESCE((SELECT SUM(e.expense_converted_amount)
                FROM expense e
               WHERE e.trip_id = p.trip_id AND e.paid_by = p.user_id), 0)
  - COALESCE((SELECT SUM(s.share_amount)
                FROM expense_sharing s
                JOIN expense e ON e.expense_id = s.expense_id
               WHERE e.trip_id = p.trip_id AND s.user_id = p.user_id), 0)
  + COALESCE((SELECT SUM(st.settlement_amount)
                FROM settlement st
               WHERE st.trip_id = p.trip_id AND st.payer_id = p.user_id), 0)
  - COALESCE((SELECT SUM(st.settlement_amount)
                FROM settlement st
               WHERE st.trip_id = p.trip_id AND st.payee_id = p.user_id), 0)
    AS balance
FROM participation p;

COMMIT;
