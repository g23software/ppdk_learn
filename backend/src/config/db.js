import 'dotenv/config';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const db = new Database(path.join(backendDir, process.env.DB_FILE || 'ppdk.db'));

db.pragma('journal_mode = WAL');   // faster, safer writes
db.pragma('foreign_keys = ON');    // SQLite has these off by default

export default db;