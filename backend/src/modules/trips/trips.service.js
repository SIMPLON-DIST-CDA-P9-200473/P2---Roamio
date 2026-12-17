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
    let brokenConnection = false;

    try {
        await client.query('BEGIN');

        const trip = await tripsRepository.insertTrip(client, tripData, userId);
        const participation = await tripsRepository.insertOrganizerParticipation(client, trip.trip_id, userId);

        await client.query('COMMIT');
        return { trip, participation };
    } catch (error) {
        try {
            await client.query('ROLLBACK');
        } catch {
            // The connection itself is broken: tell the pool to discard it.
            brokenConnection = true;
        }
        throw error; // the ORIGINAL error is passed on to the errorHandler
    } finally {
        // Always give the connection back, otherwise the pool runs dry.
        // release(true) destroys it instead of reusing a dead connection.
        client.release(brokenConnection);
    }
}

/**
 * TRIP-02: list the trips of the logged-in user.
 * A single read query: no transaction needed, pool.query is enough.
 */
export async function listTrips(userId) {
    return tripsRepository.findTripsByUser(pool, userId);
}
