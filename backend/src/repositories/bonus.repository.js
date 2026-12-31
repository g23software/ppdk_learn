// Data-access layer for bonus_stars: extra stars a teacher gives a child.
import db from '../config/db.js';

const insertStmt = db.prepare(`
  INSERT INTO bonus_stars (child_id, given_by, stars, reason, created_at)
  VALUES (@childId, @givenBy, @stars, @reason, @createdAt)`);
const listStmt = db.prepare(`
  SELECT b.id, b.stars, b.reason, b.created_at AS createdAt, u.name AS givenBy
  FROM bonus_stars b LEFT JOIN users u ON u.id = b.given_by
  WHERE b.child_id = ? ORDER BY b.created_at DESC, b.id DESC`);
const totalStmt = db.prepare(`SELECT COALESCE(SUM(stars), 0) AS total FROM bonus_stars WHERE child_id = ?`);

export const insert = (bonus) => Number(insertStmt.run(bonus).lastInsertRowid);
export const listByChild = (childId) => listStmt.all(childId);
export const totalByChild = (childId) => totalStmt.get(childId).total;
