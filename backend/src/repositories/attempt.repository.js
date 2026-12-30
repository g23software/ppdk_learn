// Data-access layer for attempts and rewards.
import db from '../config/db.js';

// INSERT OR IGNORE: if this attempt id already exists, nothing happens.
// This is what makes uploading the same attempt twice safe (idempotent).
const insertStmt = db.prepare(`
  INSERT OR IGNORE INTO attempts (id, child_id, activity_id, score, stars, duration_ms, created_at)
  VALUES (@id, @childId, @activityId, @score, @stars, @durationMs, @createdAt)`);

const totalStarsStmt = db.prepare(
  `SELECT COALESCE(SUM(stars), 0) AS total FROM attempts WHERE child_id = ?`);

const upsertRewardStmt = db.prepare(`
  INSERT INTO rewards (child_id, total_stars) VALUES (?, ?)
  ON CONFLICT(child_id) DO UPDATE SET total_stars = excluded.total_stars`);

const activityIdsStmt = db.prepare(`SELECT id FROM activities`);

export const listActivityIds = () => new Set(activityIdsStmt.all().map(r => r.id));

// Saves all attempts in ONE transaction: either all are written or none.
// Returns which ids were new and which the server already had.
export const saveAttempts = db.transaction((childId, attempts) => {
  const saved = [];
  const duplicates = [];
  for (const a of attempts) {
    const result = insertStmt.run({ ...a, childId });
    (result.changes === 1 ? saved : duplicates).push(a.id);
  }
  const totalStars = totalStarsStmt.get(childId).total;
  upsertRewardStmt.run(childId, totalStars);
  return { saved, duplicates, totalStars };
});

// One child's attempts, newest first, with the activity title (#9).
const listByChildStmt = db.prepare(`
  SELECT a.id, a.activity_id AS activityId, act.title AS activityTitle,
         a.score, a.stars, a.duration_ms AS durationMs, a.created_at AS createdAt
  FROM attempts a
  JOIN activities act ON act.id = a.activity_id
  WHERE a.child_id = ?
  ORDER BY a.created_at DESC`);

// Every attempt with child name and activity title, for the CSV export (#11).
// @teacherId NULL = every child (admin); otherwise only that teacher's class.
const listAllForReportStmt = db.prepare(`
  SELECT u.name AS child, act.title AS activity, a.score, a.stars,
         a.duration_ms AS durationMs, a.created_at AS createdAt
  FROM attempts a
  JOIN users u ON u.id = a.child_id
  JOIN activities act ON act.id = a.activity_id
  WHERE (@teacherId IS NULL OR u.teacher_id = @teacherId)
  ORDER BY u.name, a.created_at DESC`);

const countByChildStmt = db.prepare(
  `SELECT COUNT(*) AS count FROM attempts WHERE child_id = ?`);

export const listByChild = (childId) => listByChildStmt.all(childId);
export const listAllForReport = (teacherId = null) => listAllForReportStmt.all({ teacherId });
export const totalStars = (childId) => totalStarsStmt.get(childId).total;
export const countByChild = (childId) => countByChildStmt.get(childId).count;
