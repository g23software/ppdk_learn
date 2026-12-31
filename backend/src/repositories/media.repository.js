// Data-access layer for activity_media: one picture and one audio clip per activity.
import db from '../config/db.js';

const getStmt = db.prepare(`SELECT mime, data, updated_at AS updatedAt FROM activity_media WHERE activity_id = ? AND kind = ?`);
const listStmt = db.prepare(`SELECT activity_id AS activityId, kind, updated_at AS updatedAt FROM activity_media`);
const upsertStmt = db.prepare(`
  INSERT INTO activity_media (activity_id, kind, mime, data, updated_at)
  VALUES (@activityId, @kind, @mime, @data, @updatedAt)
  ON CONFLICT (activity_id, kind) DO UPDATE SET mime = excluded.mime, data = excluded.data, updated_at = excluded.updated_at`);
const deleteStmt = db.prepare(`DELETE FROM activity_media WHERE activity_id = ? AND kind = ?`);

export const get = (activityId, kind) => getStmt.get(activityId, kind);
export const save = (media) => upsertStmt.run(media);
export const remove = (activityId, kind) => deleteStmt.run(activityId, kind).changes === 1;

// Map of activityId → { image?: updatedAt, audio?: updatedAt }, without the file bytes.
export function versions() {
  const map = new Map();
  for (const r of listStmt.all()) map.set(r.activityId, { ...map.get(r.activityId), [r.kind]: r.updatedAt });
  return map;
}
