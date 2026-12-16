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
