CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('child', 'teacher')),
  username TEXT UNIQUE,
  secret_hash TEXT NOT NULL,           -- PIN (child) or password (teacher), hashed
  avatar TEXT,
  settings TEXT DEFAULT '{}'           -- JSON stored as text
);

CREATE TABLE IF NOT EXISTS activities (
  id TEXT PRIMARY KEY,                 -- matches the module id in the registry
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  config TEXT DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS attempts (
  id TEXT PRIMARY KEY,                 -- UUID generated on the tablet
  child_id INTEGER NOT NULL REFERENCES users(id),
  activity_id TEXT NOT NULL REFERENCES activities(id),
  score INTEGER,
  stars INTEGER,
  duration_ms INTEGER,
  created_at TEXT NOT NULL             -- ISO date string
);

CREATE TABLE IF NOT EXISTS rewards (
  child_id INTEGER PRIMARY KEY REFERENCES users(id),
  total_stars INTEGER DEFAULT 0,
  badges TEXT DEFAULT '[]'
);