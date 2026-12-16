import { describe, it, expect, vi, beforeEach } from 'vitest';

// Fake database client: we check the order of the queries, not PostgreSQL itself.
const client = { query: vi.fn(), release: vi.fn() };

vi.mock('../../src/config/database.js', () => ({
    pool: { connect: vi.fn(async () => client) },
}));

const { createTrip } = await import('../../src/modules/trips/trips.service.js');

const USER_ID = '11111111-1111-1111-1111-111111111111';
const TRIP_ID = '22222222-2222-2222-2222-222222222222';

const tripData = {
    trip_name: 'Week-end à Rome',
    trip_destination: 'Rome',
    trip_start_date: '2027-05-10',
    trip_end_date: '2027-05-13',
};

describe('tripsService.createTrip (TRIP-01)', () => {
    beforeEach(() => {
        client.query.mockReset();
        client.release.mockReset();
    });

    it('creates the trip and the organizer participation in one transaction', async () => {
        client.query.mockImplementation(async (sql) => {
            if (sql.includes('INSERT INTO trip')) return { rows: [{ trip_id: TRIP_ID, ...tripData }] };
            if (sql.includes('INSERT INTO participation')) {
                return { rows: [{ trip_id: TRIP_ID, user_id: USER_ID, trip_role: 'organizer', invitation_status: 'accepted' }] };
            }
            return { rows: [] };
        });

        const result = await createTrip(tripData, USER_ID);

        const statements = client.query.mock.calls.map(([sql]) => sql.trim().split(/\s+/).slice(0, 3).join(' '));
        expect(statements).toEqual(['BEGIN', 'INSERT INTO trip', 'INSERT INTO participation', 'COMMIT']);

        // created_by = logged-in user (last parameter of the trip INSERT)
        const tripInsertParams = client.query.mock.calls[1][1];
        expect(tripInsertParams.at(-1)).toBe(USER_ID);

        // The participation is linked to the trip that was just created
        expect(client.query.mock.calls[2][1]).toEqual([TRIP_ID, USER_ID]);

        expect(result.trip.trip_id).toBe(TRIP_ID);
        expect(result.participation.trip_role).toBe('organizer');
        expect(client.release).toHaveBeenCalledOnce();
    });

    it('runs ROLLBACK and releases the connection if the participation fails', async () => {
        client.query.mockImplementation(async (sql) => {
            if (sql.includes('INSERT INTO trip')) return { rows: [{ trip_id: TRIP_ID }] };
            if (sql.includes('INSERT INTO participation')) throw new Error('DB down');
            return { rows: [] };
        });

        await expect(createTrip(tripData, USER_ID)).rejects.toThrow('DB down');

        const sqls = client.query.mock.calls.map(([sql]) => sql);
        expect(sqls).toContain('ROLLBACK');
        expect(sqls).not.toContain('COMMIT');
        expect(client.release).toHaveBeenCalledWith(false);
    });

    it('keeps the original error and discards the connection if ROLLBACK fails', async () => {
        client.query.mockImplementation(async (sql) => {
            if (sql.includes('INSERT INTO trip')) throw new Error('original error');
            if (sql === 'ROLLBACK') throw new Error('Connection terminated');
            return { rows: [] };
        });

        await expect(createTrip(tripData, USER_ID)).rejects.toThrow('original error');
        expect(client.release).toHaveBeenCalledWith(true);
    });
});
