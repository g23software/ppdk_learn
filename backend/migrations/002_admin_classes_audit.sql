-- Admin role, class teacher for each child, activity on/off switch, audit log.
-- SQLite cannot change a CHECK constraint, so users is rebuilt with the same data.
-- Runs once (setup.js records it in schema_migrations), with foreign keys off.

CREATE TABLE users_new (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('child', 'teacher', 'admin')),
  username TEXT UNIQUE,
  secret_hash TEXT NOT NULL,           -- PIN (child) or password (staff), hashed
  avatar TEXT,
  settings TEXT DEFAULT '{}',          -- JSON stored as text
  teacher_id INTEGER REFERENCES users(id)  -- children only: the class teacher
);
INSERT INTO users_new (id, name, role, username, secret_hash, avatar, settings)
  SELECT id, name, role, username, secret_hash, avatar, settings FROM users;
DROP TABLE users;
ALTER TABLE users_new RENAME TO users;

ALTER TABLE activities ADD COLUMN enabled INTEGER NOT NULL DEFAULT 1;  -- 0 = hidden from children

-- Security-relevant events (AD5). user_id has no foreign key so the log survives user changes.
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY,
  at TEXT NOT NULL,                    -- ISO date
  user_id INTEGER,
  role TEXT,
  event TEXT NOT NULL,                 -- e.g. login.success, access.denied
  detail TEXT
);
CREATE INDEX IF NOT EXISTS audit_log_at ON audit_log (at);
