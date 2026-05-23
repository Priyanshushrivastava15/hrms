import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env
dotenv.config({ path: '../.env' });

import db from './db/index.js';

// Re-define dbFetchAll locally so we don't start the Express servers
const dbFetchAll = async (table, seed = []) => {
  try {
    const rows = await db.getAll(table);
    if (rows.length === 0 && seed.length > 0) {
      const formattedSeed = seed.map(item => {
        const id = item.id || item.employeeId || item.serialNumber || `seed_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        return { id, data: JSON.stringify(item) };
      });
      await db.bulkInsert(table, formattedSeed);
      return seed;
    }
    return rows.map(r => {
      if (typeof r.data === 'string') {
        try {
          return JSON.parse(r.data);
        } catch (e) {
          return r.data;
        }
      }
      return r.data || r;
    });
  } catch (err) {
    console.error(`Error in dbFetchAll for table ${table}:`, err);
    throw err;
  }
};

async function test() {
  console.log("Database URL:", process.env.DATABASE_URL);
  
  try {
    console.log("Initializing DB schema...");
    await db.initDb();
  } catch (err) {
    console.error("Failed to initialize database schema in test:", err);
  }
  
  try {
    console.log("Testing employees with seed...");
    const employees = await dbFetchAll('employees', [{ id: 'test_emp', name: 'Test' }]);
    console.log("Employees loaded successfully. Count:", employees.length);
    console.log("First employee record:", employees[0]);
  } catch (err) {
    console.error("Error loading employees:", err);
  }
  
  try {
    console.log("Testing audit_logs...");
    const logs = await dbFetchAll('audit_logs');
    console.log("Audit logs loaded successfully. Count:", logs.length);
    console.log("First log record:", logs[0]);
  } catch (err) {
    console.error("Error loading audit_logs:", err);
  }
  
  process.exit(0);
}

test();
