// Data-access layer for users. Only this file knows the users table.
import db from '../config/db.js';

const findChildByIdStmt = db.prepare(
  `SELECT * FROM users WHERE id = ? AND role = 'child'`);
const findTeacherByUsernameStmt = db.prepare(
  `SELECT * FROM users WHERE username = ? AND role = 'teacher'`);
const listChildrenStmt = db.prepare(
  `SELECT id, name, avatar FROM users WHERE role = 'child' ORDER BY name`);

// One row per child with totals worked out from the attempts table (#8).
const listChildrenWithStatsStmt = db.prepare(`
  SELECT u.id, u.name, u.avatar, u.settings,
         COALESCE(SUM(a.stars), 0) AS totalStars,
         COUNT(a.id)               AS attemptCount,
         MAX(a.created_at)         AS lastActive
  FROM users u
  LEFT JOIN attempts a ON a.child_id = u.id
  WHERE u.role = 'child'
  GROUP BY u.id
  ORDER BY u.name`);

const updateSettingsStmt = db.prepare(
  `UPDATE users SET settings = ? WHERE id = ? AND role = 'child'`);

export const findChildById = (id) => findChildByIdStmt.get(id);
export const findTeacherByUsername = (username) => findTeacherByUsernameStmt.get(username);
export const listChildrenForLogin = () => listChildrenStmt.all();
export const listChildrenWithStats = () => listChildrenWithStatsStmt.all();
export const updateSettings = (id, settings) =>
  updateSettingsStmt.run(JSON.stringify(settings), id).changes === 1;
