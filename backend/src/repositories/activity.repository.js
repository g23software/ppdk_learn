// Data-access layer for the activities table.
import db from '../config/db.js';

const listStmt = db.prepare(`SELECT id, category, title, enabled FROM activities ORDER BY rowid`);
const findStmt = db.prepare(`SELECT id, category, title, enabled FROM activities WHERE id = ?`);
const updateStmt = db.prepare(`
  UPDATE activities SET title = @title, category = @category, enabled = @enabled WHERE id = @id`);

const toActivity = (row) => row && { ...row, enabled: row.enabled === 1 };

export const listActivities = () => listStmt.all().map(toActivity);
export const findActivity = (id) => toActivity(findStmt.get(id));
export const updateActivity = (a) => updateStmt.run({ ...a, enabled: a.enabled ? 1 : 0 }).changes === 1;
