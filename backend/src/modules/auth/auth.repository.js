import { pool } from "../../config/database.js";

export async function findMemberByEmail(email) {
  const query = `
        SELECT user_id
        FROM member
        WHERE user_email = $1
        LIMIT 1
    `;

  const { rows } = await pool.query(query, [email]);

  return rows[0] ?? null;
}
export async function createMember({
  first_name,
  last_name,
  user_email,
  password_hash,
}) {
  const query = `
        INSERT INTO member (first_name, last_name, user_email, password_hash)
        VALUES ($1, $2, $3, $4)
        RETURNING user_id, first_name, last_name, user_email, user_role, user_created_at
    `;

  const values = [first_name, last_name, user_email, password_hash];
  const { rows } = await pool.query(query, values);

  return rows[0];
}
export async function findMemberForLogin(email) {
  const query = `
        SELECT    
    user_id,
    user_email,
    password_hash,
    user_role,
    first_name,
    last_name,
    user_is_deleted
        FROM member
        WHERE user_email = $1
        LIMIT 1
    `;

  const { rows } = await pool.query(query, [email]);

  return rows[0] ?? null;
}
