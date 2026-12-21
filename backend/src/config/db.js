import 'dotenv/config';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const file = process.env.DB_FILE || 'ppdk.db';
// ':memory:' is used by the tests: a fresh empty database that is never written to disk.
const db = new Database(file === ':memory:' ? file : path.join(backendDir, file));

db.pragma('journal_mode = WAL');   // faster, safer writes
db.pragma('foreign_keys = ON');    // SQLite has these off by default

export default db;
