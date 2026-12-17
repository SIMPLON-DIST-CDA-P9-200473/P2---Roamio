import { unauthorized } from '../utils/AppError.js';

/**
 * Blocks the request if no user is authenticated.
 * Contract shared with the AUTH module: once logged in, `req.user.user_id` is set.
 */
export function requireAuth(req, res, next) {
    if (!req.user?.user_id) {
        throw unauthorized();
    }
    next();
}
