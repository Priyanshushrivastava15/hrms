// server/db/index.js
import { pool } from '../config/database.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to execute a query
export const query = (text, params) => pool.query(text, params);

// Initialize DB schema automatically
export const initDb = async () => {
  try {
    const schemaPath = path.resolve(__dirname, 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(sql);
    console.log('✅ Database schema initialized successfully');
  } catch (err) {
    console.error('❌ Failed to initialize database schema:', err);
    throw err;
  }
};

// Get all rows from a table
export const getAll = async (table) => {
  const res = await query(`SELECT * FROM ${table}`);
  return res.rows;
};

// Insert multiple rows (bulk) – assumes data is an array of objects
export const bulkInsert = async (table, data) => {
  if (!Array.isArray(data) || data.length === 0) return;
  // Get columns from first object
  const columns = Object.keys(data[0]);
  const values = [];
  const placeholders = [];
  data.forEach((row, i) => {
    const rowPlaceholders = columns.map((_, j) => `$${i * columns.length + j + 1}`);
    placeholders.push(`(${rowPlaceholders.join(',')})`);
    values.push(...columns.map((col) => row[col]));
  });
  const queryText = `INSERT INTO ${table} (${columns.join(',')}) VALUES ${placeholders.join(',')} ON CONFLICT DO NOTHING`;
  await query(queryText, values);
};

// Delete all rows from a table
export const clearTable = async (table) => {
  await query(`DELETE FROM ${table}`);
};

export default { query, getAll, bulkInsert, clearTable, initDb };

