/**
 * TEMPORARY - to be removed once AUTH (session or JWT) is merged.
 *
 * Lets us test private routes before AUTH exists: the `X-User-Id` header
 * gives the id of the "logged-in" user. Only mounted if ENABLE_DEV_AUTH=true (see app.js).
 */
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function devAuth(req, res, next) {
    const userId = req.get('X-User-Id');
    if (userId && UUID_REGEX.test(userId)) {
        req.user = { user_id: userId };
    }
    next();
}
