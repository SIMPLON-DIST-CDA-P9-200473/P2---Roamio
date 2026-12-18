import 'dotenv/config';
import app from './app.js';
import { pool } from './config/database.js';

const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
  throw new Error("Configuration manquante : JWT_SECRET doit être défini.");
}

async function startServer() {
    try {
        await pool.query('SELECT 1');

        console.log('PostgreSQL connection successful');

        app.listen(PORT, () => {
            console.log(`Roamio API running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start Roamio API:', error.message);
        await pool.end();
        process.exitCode = 1;
    }
}

startServer();