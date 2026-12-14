// Business rules for logging in. No SQL and no req/res here.
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { HttpError } from '../api/http-error.js';
import { DEFAULT_SETTINGS } from '../../../shared/contract.js';
import * as users from '../repositories/user.repository.js';

const TOKEN_LIFETIME = '8h';

function secret() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing in backend/.env');
  return process.env.JWT_SECRET;
}

// The token only holds who you are and your role.
function makeToken(user) {
  return jwt.sign({ userId: user.id, role: user.role }, secret(), { expiresIn: TOKEN_LIFETIME });
}

export function verifyToken(token) {
  return jwt.verify(token, secret()); // throws if fake or expired
}

// Shape sent to the frontend. Never include secret_hash.
function toPublicUser(row) {
  const user = { id: row.id, name: row.name, role: row.role, avatar: row.avatar ?? null };
  if (row.role === 'child') {
    let saved = {};
    try { saved = JSON.parse(row.settings || '{}'); } catch { saved = {}; }
    user.settings = { ...DEFAULT_SETTINGS, ...saved };
  }
  return user;
}

export function listChildrenForLogin() {
  return users.listChildrenForLogin();
}

export function childLogin(childId, pin) {
  if (!Number.isInteger(childId) || typeof pin !== 'string' || pin === '') {
    throw new HttpError(400, 'childId (number) and pin (string) are required');
  }
  const child = users.findChildById(childId);
  // Same message whether the child is missing or the PIN is wrong,
  // so nobody can guess which child ids exist.
  if (!child || !bcrypt.compareSync(pin, child.secret_hash)) {
    throw new HttpError(401, 'Wrong PIN');
  }
  return { token: makeToken(child), user: toPublicUser(child) };
}

export function staffLogin(username, password) {
  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    throw new HttpError(400, 'username and password are required');
  }
  const teacher = users.findTeacherByUsername(username);
  if (!teacher || !bcrypt.compareSync(password, teacher.secret_hash)) {
    throw new HttpError(401, 'Wrong username or password');
  }
  return { token: makeToken(teacher), user: toPublicUser(teacher) };
}
