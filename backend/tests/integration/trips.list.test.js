import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

// The service (and therefore the database) is mocked: here we test the HTTP layer only.
vi.mock('../../src/modules/trips/trips.service.js', () => ({
    createTrip: vi.fn(),
    listTrips: vi.fn(),
}));

// Enables the temporary X-User-Id authentication (read when app.js loads).
process.env.ENABLE_DEV_AUTH = 'true';

const { default: app } = await import('../../src/app.js');
const tripsService = await import('../../src/modules/trips/trips.service.js');

const USER_ID = '11111111-1111-1111-1111-111111111111';

describe('GET /api/trips (TRIP-02)', () => {
    beforeEach(() => {
        tripsService.listTrips.mockReset();
    });

    it('401 without an authenticated user', async () => {
        const response = await request(app).get('/api/trips');

        expect(response.status).toBe(401);
        expect(response.body.error.code).toBe('UNAUTHORIZED');
        expect(tripsService.listTrips).not.toHaveBeenCalled();
    });

    it('200 with the trips of the logged-in user and their role', async () => {
        const trips = [
            {
                trip_id: 'trip-1',
                trip_name: 'Week-end à Rome',
                trip_destination: 'Rome',
                trip_start_date: '2027-05-10',
                trip_end_date: '2027-05-13',
                trip_role: 'organizer',
            },
            {
                trip_id: 'trip-2',
                trip_name: 'Japon',
                trip_destination: 'Tokyo',
                trip_start_date: '2027-09-01',
                trip_end_date: '2027-09-15',
                trip_role: 'member',
            },
        ];
        tripsService.listTrips.mockResolvedValue(trips);

        const response = await request(app).get('/api/trips').set('X-User-Id', USER_ID);

        expect(response.status).toBe(200);
        expect(response.body).toEqual(trips);
        expect(tripsService.listTrips).toHaveBeenCalledWith(USER_ID);
    });

    it('200 with an empty array when the user has no trip (empty state)', async () => {
        tripsService.listTrips.mockResolvedValue([]);

        const response = await request(app).get('/api/trips').set('X-User-Id', USER_ID);

        expect(response.status).toBe(200);
        expect(response.body).toEqual([]);
    });

    it('ignores a user id passed in the query string', async () => {
        tripsService.listTrips.mockResolvedValue([]);

        await request(app)
            .get('/api/trips?user_id=99999999-9999-9999-9999-999999999999')
            .set('X-User-Id', USER_ID);

        expect(tripsService.listTrips).toHaveBeenCalledWith(USER_ID);
    });
});
