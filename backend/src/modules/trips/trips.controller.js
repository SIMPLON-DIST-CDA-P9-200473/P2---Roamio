import { validationError } from '../../utils/AppError.js';
import { validateCreateTrip } from './trips.validator.js';
import * as tripsService from './trips.service.js';

/**
 * Controller = HTTP layer only: read the request, call the service, answer.
 * Express 5 forwards errors from async functions to the errorHandler by itself:
 * no need for try/catch here.
 */
export async function createTrip(req, res) {
    const { value, errors } = validateCreateTrip(req.body);
    if (errors) {
        throw validationError(errors);
    }

    // created_by always comes from the logged-in user, never from the body.
    const result = await tripsService.createTrip(value, req.user.user_id);

    res.status(201).json(result);
}

// TRIP-02: the user can only ever see their own trips (id taken from the session).
export async function listTrips(req, res) {
    const trips = await tripsService.listTrips(req.user.user_id);

    // An empty array (not 404) when there is no trip: the front shows its empty state.
    res.status(200).json(trips);
}
