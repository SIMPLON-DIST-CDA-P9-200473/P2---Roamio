import { pool } from '../../config/database.js';
import * as tripsRepository from './trips.repository.js';

/**
 * TRIP-01: create a trip AND the creator's "organizer" participation.
 *
 * Both inserts must succeed together or fail together: hence a transaction.
 * Without it, a crash between the two would leave a trip without an organizer.
 */
export async function createTrip(tripData, userId) {
    // A transaction lives on ONE connection: take a client from the pool
    // (pool.query could run each query on a different connection).
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const trip = await tripsRepository.insertTrip(client, tripData, userId);
        const participation = await tripsRepository.insertOrganizerParticipation(client, trip.trip_id, userId);

        await client.query('COMMIT');
        return { trip, participation };
    } catch (error) {
        await client.query('ROLLBACK');
        throw error; // passed on to the errorHandler
    } finally {
        // Always give the connection back, otherwise the pool runs dry.
        client.release();
    }
}
