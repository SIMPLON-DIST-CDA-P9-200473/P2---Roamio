/**
 * Business error with an HTTP status, turned into JSON by the error handler.
 * Error format (see docs/api/api.md):
 * { error: { code, message, fields? } }
 */
export class AppError extends Error {
    constructor(status, code, message, fields) {
        super(message);
        this.status = status;
        this.code = code;
        this.fields = fields;
    }
}

export const validationError = (fields) =>
    new AppError(422, 'VALIDATION_ERROR', 'Les données sont invalides.', fields);

export const unauthorized = () =>
    new AppError(401, 'UNAUTHORIZED', 'Authentification requise.');

export const invalidCredentials = () =>
    new AppError(401, 'INVALID_CREDENTIALS', 'E-mail ou mot de passe incorrect.');