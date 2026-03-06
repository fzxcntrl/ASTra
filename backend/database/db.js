import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Pool } = pg;

// We use process.env.DATABASE_URL or fallback to default local postgres setup
export const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/astra',
});

// Helper wrapper to ensure cleanly executing queries
export const query = (text, params) => pool.query(text, params);
