// Data-access layer for the audit log.
import db from '../config/db.js';

const insertStmt = db.prepare(`
  INSERT INTO audit_log (at, user_id, role, event, detail)
  VALUES (@at, @userId, @role, @event, @detail)`);

const listStmt = db.prepare(`
  SELECT l.id, l.at, l.user_id AS userId, l.role, u.name AS userName, l.event, l.detail
  FROM audit_log l
  LEFT JOIN users u ON u.id = l.user_id
  WHERE (@event IS NULL OR l.event = @event)
  ORDER BY l.id DESC
  LIMIT @limit`);

export const insert = (entry) => insertStmt.run(entry);
export const list = ({ event = null, limit = 200 } = {}) => listStmt.all({ event, limit });
