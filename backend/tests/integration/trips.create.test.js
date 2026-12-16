import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

// The service (and therefore the database) is mocked: here we test the HTTP layer
// only (auth, validation, status codes, JSON format).
vi.mock('../../src/modules/trips/trips.service.js', () => ({
    createTrip: vi.fn(),
}));

// Enables the temporary X-User-Id authentication (read when app.js loads).
process.env.ENABLE_DEV_AUTH = 'true';

const { default: app } = await import('../../src/app.js');
const tripsService = await import('../../src/modules/trips/trips.service.js');

const USER_ID = '11111111-1111-1111-1111-111111111111';

const validTrip = {
    trip_name: 'Week-end à Rome',
    trip_destination: 'Rome',
    trip_start_date: '2027-05-10',
    trip_end_date: '2027-05-13',
    budget_total_amount: 600,
};

describe('POST /api/trips (TRIP-01)', () => {
    beforeEach(() => {
        tripsService.createTrip.mockReset();
    });

    it('401 without an authenticated user', async () => {
        const response = await request(app).post('/api/trips').send(validTrip);

        expect(response.status).toBe(401);
        expect(response.body.error.code).toBe('UNAUTHORIZED');
        expect(tripsService.createTrip).not.toHaveBeenCalled();
    });

    it('201 with the trip and the participation', async () => {
        tripsService.createTrip.mockResolvedValue({
            trip: { trip_id: 'trip-1', ...validTrip, trip_duration: 4, created_by: USER_ID },
            participation: { trip_role: 'organizer', invitation_status: 'accepted' },
        });

        const response = await request(app).post('/api/trips').set('X-User-Id', USER_ID).send(validTrip);

        expect(response.status).toBe(201);
        expect(response.body.trip.trip_duration).toBe(4);
        expect(response.body.participation.trip_role).toBe('organizer');
        expect(tripsService.createTrip).toHaveBeenCalledWith(
            expect.objectContaining({ trip_name: 'Week-end à Rome' }),
            USER_ID,
        );
    });

    it('422 with the error detail when the dates are inverted', async () => {
        const response = await request(app)
            .post('/api/trips')
            .set('X-User-Id', USER_ID)
            .send({ ...validTrip, trip_end_date: '2027-05-01' });

        expect(response.status).toBe(422);
        expect(response.body).toEqual({
            error: {
                code: 'VALIDATION_ERROR',
                message: 'Les données sont invalides.',
                fields: { trip_end_date: 'La fin précède le début.' },
            },
        });
        expect(tripsService.createTrip).not.toHaveBeenCalled();
    });

    it('ignores a created_by sent by the client', async () => {
        tripsService.createTrip.mockResolvedValue({ trip: {}, participation: {} });

        await request(app)
            .post('/api/trips')
            .set('X-User-Id', USER_ID)
            .send({ ...validTrip, created_by: '99999999-9999-9999-9999-999999999999' });

        const [tripData, userId] = tripsService.createTrip.mock.calls[0];
        expect(tripData).not.toHaveProperty('created_by');
        expect(userId).toBe(USER_ID);
    });

    it('400 on malformed JSON', async () => {
        const response = await request(app)
            .post('/api/trips')
            .set('X-User-Id', USER_ID)
            .set('Content-Type', 'application/json')
            .send('{"trip_name": ');

        expect(response.status).toBe(400);
        expect(response.body.error.code).toBe('BAD_REQUEST');
    });

    it('413 (not 500) when the body is too large', async () => {
        const response = await request(app)
            .post('/api/trips')
            .set('X-User-Id', USER_ID)
            .send({ ...validTrip, trip_description: 'x'.repeat(200_000) });

        expect(response.status).toBe(413);
    });

    it('409 when PostgreSQL reports a unique constraint violation', async () => {
        tripsService.createTrip.mockRejectedValue(Object.assign(new Error('duplicate'), { code: '23505' }));

        const response = await request(app).post('/api/trips').set('X-User-Id', USER_ID).send(validTrip);

        expect(response.status).toBe(409);
    });
});
