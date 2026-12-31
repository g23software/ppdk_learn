// Creates the tables and the made-up test data. Used by `npm run db:setup` and by the tests.
import fs from 'fs';
import bcrypt from 'bcryptjs';
import db from './db.js';

const MIGRATIONS_DIR = new URL('../../migrations/', import.meta.url);

// Runs every migrations/*.sql file once, in name order, and remembers which ran.
// 001 uses IF NOT EXISTS, so databases made before this runner pick it up safely.
function migrate() {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)`);
  const done = new Set(db.prepare(`SELECT name FROM schema_migrations`).all().map((r) => r.name));
  const files = fs.readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith('.sql')).sort();
  for (const file of files) {
    if (done.has(file)) continue;
    const sql = fs.readFileSync(new URL(file, MIGRATIONS_DIR), 'utf8');
    db.pragma('foreign_keys = OFF');  // needed to rebuild a table; cannot change inside a transaction
    db.transaction(() => {
      db.exec(sql);
      db.prepare(`INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)`).run(file, new Date().toISOString());
    })();
    db.pragma('foreign_keys = ON');
    const broken = db.pragma('foreign_key_check');
    if (broken.length) throw new Error(`Migration ${file} left broken references: ${JSON.stringify(broken)}`);
  }
}

export function setupDatabase() {
  migrate();

  const hash = (s) => bcrypt.hashSync(s, 10);

  const addUser = db.prepare(`
    INSERT OR IGNORE INTO users (id, name, role, username, secret_hash, avatar)
    VALUES (?, ?, ?, ?, ?, ?)`);
  addUser.run(1, 'Cikgu Test', 'teacher', 'teacher1', hash('teacher123'), null);
  addUser.run(2, 'Adam', 'child', null, hash('1234'), 'cat');
  addUser.run(3, 'Mei',  'child', null, hash('1234'), 'star');
  addUser.run(4, 'Ravi', 'child', null, hash('1234'), 'car');
  addUser.run(5, 'Admin', 'admin', 'admin1', hash('admin123'), null);
  addUser.run(6, 'Cikgu Dua', 'teacher', 'teacher2', hash('teacher234'), null);
  addUser.run(7, 'Lina', 'child', null, hash('1234'), 'star');

  // Classes: Adam, Mei and Ravi are with teacher1; Lina is with teacher2.
  const setTeacher = db.prepare(`UPDATE users SET teacher_id = ? WHERE id = ? AND teacher_id IS NULL`);
  for (const id of [2, 3, 4]) setTeacher.run(1, id);
  setTeacher.run(6, 7);

  const addActivity = db.prepare(`
    INSERT OR IGNORE INTO activities (id, category, title) VALUES (?, ?, ?)`);
  addActivity.run('count-apples', 'numeracy', 'Count the apples');
  addActivity.run('letter-match', 'literacy', 'Match the letter');
  addActivity.run('colour-match', 'cognitive', 'Match the colours');
  addActivity.run('match-emotion', 'cognitive', 'Match the Emotion');
  return db;
}
