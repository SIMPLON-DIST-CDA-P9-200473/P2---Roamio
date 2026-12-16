/**
 * Validates the body of POST /api/trips (TRIP-01).
 *
 * Returns { value, errors }:
 * - value  : clean object, containing ONLY the allowed fields
 *            (trip_duration, created_by... sent by the client are ignored);
 * - errors : { field: message } or null when everything is valid.
 */
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const CURRENCY_REGEX = /^[A-Z]{3}$/;
const MAX_BUDGET = 99999999.99; // NUMERIC(10,2) in the database

function isValidDate(value) {
    if (typeof value !== 'string' || !DATE_REGEX.test(value)) return false;
    // Rejects dates that do not exist, e.g. 2027-02-30.
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function validateText(body, field, { required, max }, value, errors) {
    const raw = body[field];
    const isBlank = typeof raw === 'string' && raw.trim() === '';

    if (raw === undefined || raw === null || isBlank) {
        if (required) errors[field] = 'Champ obligatoire.';
        else if (raw !== undefined) value[field] = null;
        return;
    }
    if (typeof raw !== 'string') {
        errors[field] = 'Doit être un texte.';
        return;
    }
    if (raw.trim().length > max) {
        errors[field] = `${max} caractères maximum.`;
        return;
    }
    value[field] = raw.trim();
}

export function validateCreateTrip(body = {}) {
    const value = {};
    const errors = {};

    validateText(body, 'trip_name', { required: true, max: 150 }, value, errors);
    validateText(body, 'trip_destination', { required: true, max: 250 }, value, errors);
    validateText(body, 'trip_description', { required: false, max: 2000 }, value, errors);

    for (const field of ['trip_start_date', 'trip_end_date']) {
        if (body[field] === undefined || body[field] === null || body[field] === '') {
            errors[field] = 'Champ obligatoire.';
        } else if (!isValidDate(body[field])) {
            errors[field] = 'Date invalide (format attendu : AAAA-MM-JJ).';
        } else {
            value[field] = body[field];
        }
    }

    // ISO strings in the same format compare correctly as text.
    if (value.trip_start_date && value.trip_end_date && value.trip_end_date < value.trip_start_date) {
        errors.trip_end_date = 'La fin précède le début.';
    }

    // Optional: when absent, PostgreSQL applies the default (EUR).
    if (body.trip_currency !== undefined && body.trip_currency !== null) {
        const currency = typeof body.trip_currency === 'string' ? body.trip_currency.trim().toUpperCase() : '';
        if (!CURRENCY_REGEX.test(currency)) {
            errors.trip_currency = 'Code devise ISO sur 3 lettres (ex. EUR).';
        } else {
            value.trip_currency = currency;
        }
    }

    // Optional and nullable; when present: number >= 0 with at most 2 decimals.
    if (body.budget_total_amount !== undefined) {
        const budget = body.budget_total_amount;
        if (budget === null) {
            value.budget_total_amount = null;
        } else if (typeof budget !== 'number' || !Number.isFinite(budget)) {
            errors.budget_total_amount = 'Doit être un nombre.';
        } else if (budget < 0) {
            errors.budget_total_amount = 'Doit être supérieur ou égal à 0.';
        } else if (budget > MAX_BUDGET) {
            errors.budget_total_amount = 'Montant trop élevé.';
        } else if (Math.abs(budget * 100 - Math.round(budget * 100)) > 1e-6) {
            // Tolerance needed: in JS, 1.15 * 100 = 114.99999999999999.
            errors.budget_total_amount = '2 décimales maximum.';
        } else {
            value.budget_total_amount = budget;
        }
    }

    return { value, errors: Object.keys(errors).length > 0 ? errors : null };
}
