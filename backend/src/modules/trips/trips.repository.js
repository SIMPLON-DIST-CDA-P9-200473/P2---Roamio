/**
 * SQL access for the trips module. Nothing but SQL here: no business rules.
 *
 * Each function takes a `db` parameter: either the pool, or a client that is
 * inside a transaction. That way the service decides whether queries share a transaction.
 * Always use $1, $2... parameters: never concatenate values into SQL (SQL injection).
 */

// Columns sent back to the client. trip_duration is computed by PostgreSQL.
const TRIP_FIELDS = [
    'trip_id', 'trip_name', 'trip_destination', 'trip_description',
    'trip_start_date', 'trip_end_date', 'trip_duration', 'trip_currency',
    'budget_total_amount', 'trip_created_at', 'created_by',
];

// With a JOIN, columns must be prefixed by the table alias (t.trip_id):
// trip_id exists in both trip and participation, PostgreSQL would call it ambiguous.
const tripColumns = (alias) => TRIP_FIELDS.map((field) => (alias ? `${alias}.${field}` : field)).join(', ');

const TRIP_COLUMNS = tripColumns();

export async function insertTrip(db, trip, userId) {
    const { rows } = await db.query(
        `INSERT INTO trip (
            trip_name, trip_destination, trip_description,
            trip_start_date, trip_end_date, trip_currency,
            budget_total_amount, created_by
        )
        VALUES ($1, $2, $3, $4, $5, COALESCE($6, 'EUR'), $7, $8)
        RETURNING ${TRIP_COLUMNS}`,
        [
            trip.trip_name,
            trip.trip_destination,
            trip.trip_description ?? null,
            trip.trip_start_date,
            trip.trip_end_date,
            trip.trip_currency ?? null,
            trip.budget_total_amount ?? null,
            userId,
        ],
    );
    return rows[0];
}

export async function insertOrganizerParticipation(db, tripId, userId) {
    const { rows } = await db.query(
        `INSERT INTO participation (trip_id, user_id, trip_role, invitation_status, joined_at)
        VALUES ($1, $2, 'organizer', 'accepted', now())
        RETURNING participation_id, trip_id, user_id, trip_role, invitation_status, joined_at`,
        [tripId, userId],
    );
    return rows[0];
}

/**
 * TRIP-02: trips the user organizes or has joined, with their role.
 * Only `accepted` participations: pending and declined invitations are left out
 * (pending ones are listed by MEMBER-02).
 */
export async function findTripsByUser(db, userId) {
    const { rows } = await db.query(
        `SELECT ${tripColumns('t')}, p.trip_role
        FROM trip t
        JOIN participation p ON p.trip_id = t.trip_id
        WHERE p.user_id = $1
          AND p.invitation_status = 'accepted'
        ORDER BY t.trip_start_date ASC, t.trip_name ASC`,
        [userId],
    );
    return rows;
}
