import { AppError } from '../utils/AppError.js';

// PostgreSQL error codes -> HTTP responses.
// The SQL CHECK constraints are a safety net: the validator should catch errors first.
const PG_ERRORS = {
    '23514': [422, 'VALIDATION_ERROR', 'Une contrainte de la base de données est violée.'], // check_violation
    '23502': [422, 'VALIDATION_ERROR', 'Un champ obligatoire est manquant.'], // not_null_violation
    '23503': [422, 'INVALID_REFERENCE', 'Une ressource liée est introuvable.'], // foreign_key_violation
    '23505': [409, 'CONFLICT', 'Cette ressource existe déjà.'], // unique_violation
    '22P02': [400, 'BAD_REQUEST', 'Format de donnée invalide.'], // invalid_text_representation (bad UUID...)
};

// Express recognises an error handler by its 4 parameters: keep `next` even if unused.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
    if (err instanceof AppError) {
        const body = { code: err.code, message: err.message };
        if (err.fields) body.fields = err.fields;
        return res.status(err.status).json({ error: body });
    }

    // Malformed JSON body sent by the client (thrown by express.json()).
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'JSON invalide.' } });
    }

    // Other client errors raised by Express (body too large 413, bad charset 415...).
    if (err.expose && err.status >= 400 && err.status < 500) {
        return res.status(err.status).json({ error: { code: 'BAD_REQUEST', message: err.message } });
    }

    const pgError = PG_ERRORS[err.code];
    if (pgError) {
        const [status, code, message] = pgError;
        return res.status(status).json({ error: { code, message } });
    }

    // Unexpected error: log it server-side, never send the details to the client.
    console.error(err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Erreur interne du serveur.' } });
}
