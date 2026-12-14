// Data-access layer for users. Only this file knows the users table.
import db from '../config/db.js';

const findChildByIdStmt = db.prepare(
  `SELECT * FROM users WHERE id = ? AND role = 'child'`);
const findTeacherByUsernameStmt = db.prepare(
  `SELECT * FROM users WHERE username = ? AND role = 'teacher'`);
const listChildrenStmt = db.prepare(
  `SELECT id, name, avatar FROM users WHERE role = 'child' ORDER BY name`);

export const findChildById = (id) => findChildByIdStmt.get(id);
export const findTeacherByUsername = (username) => findTeacherByUsernameStmt.get(username);
export const listChildrenForLogin = () => listChildrenStmt.all();
