import { describe, it, expect, vi } from 'vitest';
import { findTripsByUser } from '../../src/modules/trips/trips.repository.js';

const USER_ID = '11111111-1111-1111-1111-111111111111';

describe('tripsRepository.findTripsByUser (TRIP-02)', () => {
    it('only selects accepted participations of the given user, in date order', async () => {
        const db = { query: vi.fn(async () => ({ rows: [] })) };

        await findTripsByUser(db, USER_ID);

        const [sql, params] = db.query.mock.calls[0];
        expect(sql).toMatch(/JOIN participation p ON p\.trip_id = t\.trip_id/);
        expect(sql).toMatch(/p\.user_id = \$1/);
        expect(sql).toMatch(/p\.invitation_status = 'accepted'/);
        expect(sql).toMatch(/ORDER BY t\.trip_start_date ASC/);
        // The user id is passed as a parameter, never concatenated into the SQL
        expect(params).toEqual([USER_ID]);
        expect(sql).not.toContain(USER_ID);
    });

    it('prefixes the trip columns to avoid an ambiguous trip_id', async () => {
        const db = { query: vi.fn(async () => ({ rows: [] })) };

        await findTripsByUser(db, USER_ID);

        const [sql] = db.query.mock.calls[0];
        expect(sql).toContain('t.trip_id');
        expect(sql).toContain('t.trip_duration');
        expect(sql).toContain('p.trip_role');
    });

    it('returns the rows as they come from the database', async () => {
        const rows = [{ trip_id: 'trip-1', trip_role: 'organizer' }];
        const db = { query: vi.fn(async () => ({ rows })) };

        await expect(findTripsByUser(db, USER_ID)).resolves.toEqual(rows);
    });
});
