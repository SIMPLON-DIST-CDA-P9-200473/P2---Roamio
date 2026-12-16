
-- =====================================================
-- Roamio - Migration 002
-- Correction de la contrainte transport_seats
-- =====================================================

BEGIN;

-- Supprimer l'ancienne contrainte
ALTER TABLE transport
DROP CONSTRAINT chk_transport_seats;

-- Autoriser NULL pour tous les transports.
-- Si des places sont renseignées :
-- - minimum 1 place
-- - uniquement pour car et carpool
ALTER TABLE transport
    ADD CONSTRAINT chk_transport_seats
        CHECK (
            transport_seats_available IS NULL
                OR (
                transport_seats_available >= 1
                    AND transport_mode IN ('car', 'carpool')
                )
            );

COMMIT;
