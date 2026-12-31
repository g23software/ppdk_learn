-- F5: each child's activity plan (assigned or not, difficulty).
-- No row means "assigned, normal", so existing children keep every activity.
CREATE TABLE IF NOT EXISTS child_activity (
  child_id INTEGER NOT NULL REFERENCES users(id),
  activity_id TEXT NOT NULL REFERENCES activities(id),
  assigned INTEGER NOT NULL DEFAULT 1,
  difficulty TEXT NOT NULL DEFAULT 'normal' CHECK (difficulty IN ('easy', 'normal', 'hard')),
  PRIMARY KEY (child_id, activity_id)
);

-- Teacher use case "manage rewards": extra stars a teacher gives, with a reason.
CREATE TABLE IF NOT EXISTS bonus_stars (
  id INTEGER PRIMARY KEY,
  child_id INTEGER NOT NULL REFERENCES users(id),
  given_by INTEGER NOT NULL REFERENCES users(id),
  stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS bonus_stars_child ON bonus_stars (child_id);

-- F8: one picture and one audio clip per activity, uploaded by the admin.
CREATE TABLE IF NOT EXISTS activity_media (
  activity_id TEXT NOT NULL REFERENCES activities(id),
  kind TEXT NOT NULL CHECK (kind IN ('image', 'audio')),
  mime TEXT NOT NULL,
  data BLOB NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (activity_id, kind)
);
