// Data-access layer for child_activity: which activities a child gets, and how hard.
import db from '../config/db.js';

const listStmt = db.prepare(`
  SELECT activity_id AS activityId, assigned, difficulty FROM child_activity WHERE child_id = ?`);
const upsertStmt = db.prepare(`
  INSERT INTO child_activity (child_id, activity_id, assigned, difficulty)
  VALUES (@childId, @activityId, @assigned, @difficulty)
  ON CONFLICT (child_id, activity_id) DO UPDATE SET assigned = excluded.assigned, difficulty = excluded.difficulty`);

// Map of activityId → { assigned, difficulty }; activities without a row are not in it.
export function planFor(childId) {
  return new Map(listStmt.all(childId).map((r) => [r.activityId, { assigned: r.assigned === 1, difficulty: r.difficulty }]));
}

export const savePlan = db.transaction((childId, rows) => {
  for (const r of rows) upsertStmt.run({ childId, activityId: r.id, assigned: r.assigned ? 1 : 0, difficulty: r.difficulty });
});
