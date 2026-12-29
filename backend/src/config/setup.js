// Creates the tables and the made-up test data. Used by `npm run db:setup` and by the tests.
import fs from 'fs';
import bcrypt from 'bcryptjs';
import db from './db.js';

export function setupDatabase() {
  const sql = fs.readFileSync(new URL('../../migrations/001_init.sql', import.meta.url), 'utf8');
  db.exec(sql);

  const hash = (s) => bcrypt.hashSync(s, 10);

  const addUser = db.prepare(`
    INSERT OR IGNORE INTO users (id, name, role, username, secret_hash, avatar)
    VALUES (?, ?, ?, ?, ?, ?)`);
  addUser.run(1, 'Cikgu Test', 'teacher', 'teacher1', hash('teacher123'), null);
  addUser.run(2, 'Adam', 'child', null, hash('1234'), 'cat');
  addUser.run(3, 'Mei',  'child', null, hash('1234'), 'star');
  addUser.run(4, 'Ravi', 'child', null, hash('1234'), 'car');

  const addActivity = db.prepare(`
    INSERT OR IGNORE INTO activities (id, category, title) VALUES (?, ?, ?)`);
  addActivity.run('count-apples', 'numeracy', 'Count the apples');
  addActivity.run('letter-match', 'literacy', 'Match the letter');
  addActivity.run('colour-match', 'cognitive', 'Match the colours');
  addActivity.run('match-emotion', 'cognitive', 'Match the Emotion');
  return db;
}
