import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

try {
  await pool.query(schemaSql);
  console.log('Sumadhura Foods PostgreSQL schema initialized successfully.');
} catch (err) {
  console.error('Failed to initialize PostgreSQL schema:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
