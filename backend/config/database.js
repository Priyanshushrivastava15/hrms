import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Load from server/.env  (one level up from config/)
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// server/config/database.js

import pkg from 'pg';
const { Pool } = pkg;

// Ensure DATABASE_URL is set in .env
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL not defined in environment');
  process.exit(1);
}

// Create a connection pool
export const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false
  },
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

// Helper to query the DB
export const query = (text, params) => pool.query(text, params);

// Export for use in other modules
export default { pool, query };
