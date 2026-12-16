import pg from 'pg';

const { Pool, types } = pg;

// Keep DATE columns as 'YYYY-MM-DD' strings. By default pg turns them into a JS Date
// at local midnight, which JSON shows in UTC: 2027-05-10 would come back as 2027-05-09T22:00Z.
const PG_DATE_OID = 1082;
types.setTypeParser(PG_DATE_OID, (value) => value);

export const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});