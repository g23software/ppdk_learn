// Data-access layer for users. Only this file knows the users table.
import db from '../config/db.js';

const findChildByIdStmt = db.prepare(
  `SELECT * FROM users WHERE id = ? AND role = 'child'`);
const findStaffByUsernameStmt = db.prepare(
  `SELECT * FROM users WHERE username = ? AND role IN ('teacher', 'admin')`);
const findByIdStmt = db.prepare(`SELECT * FROM users WHERE id = ?`);
const listChildrenStmt = db.prepare(
  `SELECT id, name, avatar FROM users WHERE role = 'child' ORDER BY name`);

// One row per child with totals worked out from the attempts table (#8).
// @teacherId NULL = every child (admin); otherwise only that teacher's class.
const listChildrenWithStatsStmt = db.prepare(`
  SELECT u.id, u.name, u.avatar, u.settings, u.teacher_id AS teacherId,
         COALESCE(SUM(a.stars), 0)
           + (SELECT COALESCE(SUM(b.stars), 0) FROM bonus_stars b WHERE b.child_id = u.id) AS totalStars,
         COUNT(a.id)               AS attemptCount,
         MAX(a.created_at)         AS lastActive
  FROM users u
  LEFT JOIN attempts a ON a.child_id = u.id
  WHERE u.role = 'child' AND (@teacherId IS NULL OR u.teacher_id = @teacherId)
  GROUP BY u.id
  ORDER BY u.name`);

const updateSettingsStmt = db.prepare(
  `UPDATE users SET settings = ? WHERE id = ? AND role = 'child'`);

// Admin: everyone, without secrets.
const listUsersStmt = db.prepare(`
  SELECT id, name, role, username, avatar, teacher_id AS teacherId
  FROM users ORDER BY CASE role WHEN 'admin' THEN 0 WHEN 'teacher' THEN 1 ELSE 2 END, name`);
const usernameTakenStmt = db.prepare(`SELECT 1 FROM users WHERE username = ? AND id != ?`);
const insertUserStmt = db.prepare(`
  INSERT INTO users (name, role, username, secret_hash, avatar, teacher_id)
  VALUES (@name, @role, @username, @secretHash, @avatar, @teacherId)`);

export const findChildById = (id) => findChildByIdStmt.get(id);
export const findStaffByUsername = (username) => findStaffByUsernameStmt.get(username);
export const findById = (id) => findByIdStmt.get(id);
export const listChildrenForLogin = () => listChildrenStmt.all();
export const listChildrenWithStats = (teacherId = null) => listChildrenWithStatsStmt.all({ teacherId });
export const updateSettings = (id, settings) =>
  updateSettingsStmt.run(JSON.stringify(settings), id).changes === 1;

export const listUsers = () => listUsersStmt.all();
export const usernameTaken = (username, exceptId = 0) => Boolean(usernameTakenStmt.get(username, exceptId));
export const insertUser = (user) => Number(insertUserStmt.run(user).lastInsertRowid);

// Only the columns named in `changes` are updated (name, avatar, teacher_id, secret_hash).
const UPDATABLE = { name: 'name', avatar: 'avatar', teacherId: 'teacher_id', secretHash: 'secret_hash' };
export function updateUser(id, changes) {
  const keys = Object.keys(changes).filter((k) => k in UPDATABLE);
  if (keys.length === 0) return false;
  const sets = keys.map((k) => `${UPDATABLE[k]} = @${k}`).join(', ');
  return db.prepare(`UPDATE users SET ${sets} WHERE id = @id`).run({ ...changes, id }).changes === 1;
}
