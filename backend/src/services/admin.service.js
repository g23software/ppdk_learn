// Administrator use cases (Use Case view): manage users and classes, activity content, audit log.
import bcrypt from 'bcryptjs';
import { HttpError } from '../api/http-error.js';
import * as users from '../repositories/user.repository.js';
import * as activities from '../repositories/activity.repository.js';
import * as audit from './audit.service.js';

export const AVATARS = ['cat', 'star', 'car'];
// The six skill areas from the report (F2).
export const CATEGORIES = ['numeracy', 'literacy', 'cognitive', 'communication', 'living-skills', 'social'];

const PIN = /^\d{4}$/;
const USERNAME = /^[a-z0-9._-]{3,30}$/;
const MIN_PASSWORD = 8;
const hash = (s) => bcrypt.hashSync(s, 10);

function cleanName(name) {
  const n = typeof name === 'string' ? name.trim() : '';
  if (n.length < 1 || n.length > 40) throw new HttpError(400, 'name must be 1-40 characters');
  return n;
}

function teacherIdOr400(raw) {
  const id = Number(raw);
  const t = Number.isInteger(id) ? users.findById(id) : null;
  if (!t || t.role !== 'teacher') throw new HttpError(400, 'teacherId must be the id of a teacher');
  return id;
}

export const listUsers = () => users.listUsers();

export function createUser(actor, body = {}) {
  const name = cleanName(body.name);
  let user;
  if (body.role === 'child') {
    if (!AVATARS.includes(body.avatar)) throw new HttpError(400, `avatar must be one of: ${AVATARS.join(', ')}`);
    if (!PIN.test(body.pin ?? '')) throw new HttpError(400, 'pin must be 4 digits');
    user = { name, role: 'child', username: null, secretHash: hash(body.pin), avatar: body.avatar, teacherId: teacherIdOr400(body.teacherId) };
  } else if (body.role === 'teacher') {
    const username = String(body.username ?? '').trim().toLowerCase();
    if (!USERNAME.test(username)) throw new HttpError(400, 'username must be 3-30 of a-z 0-9 . _ -');
    if (users.usernameTaken(username)) throw new HttpError(409, 'That username is taken');
    if (typeof body.password !== 'string' || body.password.length < MIN_PASSWORD) {
      throw new HttpError(400, `password must be at least ${MIN_PASSWORD} characters`);
    }
    user = { name, role: 'teacher', username, secretHash: hash(body.password), avatar: null, teacherId: null };
  } else {
    throw new HttpError(400, 'role must be child or teacher');
  }
  const id = users.insertUser(user);
  audit.record('admin.user.created', actor, `${user.role} ${id} (${name})`);
  return users.listUsers().find((u) => u.id === id);
}

// Change a child's name, picture, class or PIN, or a teacher's name or password.
export function updateUser(actor, rawId, body = {}) {
  const id = Number(rawId);
  const user = Number.isInteger(id) ? users.findById(id) : null;
  if (!user || user.role === 'admin') throw new HttpError(404, 'User not found');
  const changes = {};
  const said = [];
  if (body.name !== undefined) { changes.name = cleanName(body.name); said.push('name'); }
  if (user.role === 'child') {
    if (body.avatar !== undefined) {
      if (!AVATARS.includes(body.avatar)) throw new HttpError(400, `avatar must be one of: ${AVATARS.join(', ')}`);
      changes.avatar = body.avatar; said.push('avatar');
    }
    if (body.teacherId !== undefined) { changes.teacherId = teacherIdOr400(body.teacherId); said.push(`class → teacher ${changes.teacherId}`); }
    if (body.pin !== undefined) {
      if (!PIN.test(body.pin)) throw new HttpError(400, 'pin must be 4 digits');
      changes.secretHash = hash(body.pin); said.push('PIN reset');
    }
  } else if (body.password !== undefined) {
    if (typeof body.password !== 'string' || body.password.length < MIN_PASSWORD) {
      throw new HttpError(400, `password must be at least ${MIN_PASSWORD} characters`);
    }
    changes.secretHash = hash(body.password); said.push('password reset');
  }
  if (said.length === 0) throw new HttpError(400, 'Nothing to change');
  users.updateUser(id, changes);
  audit.record('admin.user.updated', actor, `${user.role} ${id} (${user.name}): ${said.join(', ')}`);
  return users.listUsers().find((u) => u.id === id);
}

// F8 (simplified): rename an activity, move it to a skill area, or switch it off for children.
export function updateActivity(actor, id, body = {}) {
  const current = activities.findActivity(id);
  if (!current) throw new HttpError(404, 'Activity not found');
  const next = { ...current };
  if (body.title !== undefined) {
    const t = typeof body.title === 'string' ? body.title.trim() : '';
    if (t.length < 1 || t.length > 60) throw new HttpError(400, 'title must be 1-60 characters');
    next.title = t;
  }
  if (body.category !== undefined) {
    if (!CATEGORIES.includes(body.category)) throw new HttpError(400, `category must be one of: ${CATEGORIES.join(', ')}`);
    next.category = body.category;
  }
  if (body.enabled !== undefined) {
    if (typeof body.enabled !== 'boolean') throw new HttpError(400, 'enabled must be true or false');
    next.enabled = body.enabled;
  }
  activities.updateActivity(next);
  const what = ['title', 'category', 'enabled'].filter((k) => next[k] !== current[k]).map((k) => `${k}: ${current[k]} → ${next[k]}`);
  audit.record('admin.activity.updated', actor, `${id}: ${what.join(', ') || 'no change'}`);
  return next;
}
