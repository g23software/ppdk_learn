// Data-access layer for the activities table.
import db from '../config/db.js';

const listStmt = db.prepare(`SELECT id, category, title FROM activities ORDER BY rowid`);

export const listActivities = () => listStmt.all();
