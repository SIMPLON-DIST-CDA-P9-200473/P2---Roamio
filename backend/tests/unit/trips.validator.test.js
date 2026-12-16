import { describe, it, expect } from 'vitest';
import { validateCreateTrip } from '../../src/modules/trips/trips.validator.js';

const validTrip = {
    trip_name: 'Week-end à Rome',
    trip_destination: 'Rome',
    trip_start_date: '2027-05-10',
    trip_end_date: '2027-05-13',
};

describe('validateCreateTrip (TRIP-01)', () => {
    it('accepts a trip with only the required fields', () => {
        const { value, errors } = validateCreateTrip(validTrip);

        expect(errors).toBeNull();
        expect(value).toEqual(validTrip);
    });

    it('requires name, destination and dates', () => {
        const { errors } = validateCreateTrip({});

        expect(errors).toEqual({
            trip_name: 'Champ obligatoire.',
            trip_destination: 'Champ obligatoire.',
            trip_start_date: 'Champ obligatoire.',
            trip_end_date: 'Champ obligatoire.',
        });
    });

    it('rejects an end date before the start date', () => {
        const { errors } = validateCreateTrip({ ...validTrip, trip_end_date: '2027-05-09' });

        expect(errors).toEqual({ trip_end_date: 'La fin précède le début.' });
    });

    it('accepts a one-day trip (start = end)', () => {
        const { errors } = validateCreateTrip({ ...validTrip, trip_end_date: '2027-05-10' });

        expect(errors).toBeNull();
    });

    it('rejects a date that does not exist', () => {
        const { errors } = validateCreateTrip({ ...validTrip, trip_start_date: '2027-02-30' });

        expect(errors.trip_start_date).toMatch(/Date invalide/);
    });

    it('accepts a null budget and a budget of 0', () => {
        expect(validateCreateTrip({ ...validTrip, budget_total_amount: null }).errors).toBeNull();
        expect(validateCreateTrip({ ...validTrip, budget_total_amount: 0 }).errors).toBeNull();
    });

    it('rejects a negative budget', () => {
        const { errors } = validateCreateTrip({ ...validTrip, budget_total_amount: -1 });

        expect(errors).toEqual({ budget_total_amount: 'Doit être supérieur ou égal à 0.' });
    });

    it('accepts budgets with 2 decimals despite floating-point rounding', () => {
        for (const budget of [1.15, 0.29, 600.15, 1234.56]) {
            expect(validateCreateTrip({ ...validTrip, budget_total_amount: budget }).errors).toBeNull();
        }
    });

    it('treats a blank optional description as null', () => {
        const { value, errors } = validateCreateTrip({ ...validTrip, trip_description: '   ' });

        expect(errors).toBeNull();
        expect(value.trip_description).toBeNull();
    });

    it('rejects a budget with more than 2 decimals', () => {
        const { errors } = validateCreateTrip({ ...validTrip, budget_total_amount: 10.555 });

        expect(errors).toEqual({ budget_total_amount: '2 décimales maximum.' });
    });

    it('converts the currency to uppercase and rejects an invalid code', () => {
        expect(validateCreateTrip({ ...validTrip, trip_currency: 'jpy' }).value.trip_currency).toBe('JPY');
        expect(validateCreateTrip({ ...validTrip, trip_currency: 'EURO' }).errors).toHaveProperty('trip_currency');
    });

    it('ignores fields the client is not allowed to send', () => {
        const { value } = validateCreateTrip({
            ...validTrip,
            trip_duration: 99,
            created_by: 'someone-else',
            trip_id: 'forced-id',
        });

        expect(value).not.toHaveProperty('trip_duration');
        expect(value).not.toHaveProperty('created_by');
        expect(value).not.toHaveProperty('trip_id');
    });
});
