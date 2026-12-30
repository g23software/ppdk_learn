// Teacher-side rules for children: list, attempts, sensory settings (#8-10).
// A teacher only reaches the children of their own class; an admin reaches every child.
import { HttpError } from '../api/http-error.js';
import { validateSettings, SETTING_OPTIONS } from '../../../shared/contract.js';
import * as users from '../repositories/user.repository.js';
import * as attempts from '../repositories/attempt.repository.js';
import { parseSettings } from './settings.js';
import * as audit from './audit.service.js';

// null = no class filter (admin).
export const classOf = (viewer) => (viewer?.role === 'teacher' ? viewer.userId : null);

// The :id from the URL. Anything that is not a child id is simply "not found".
function findChildFor(viewer, rawId) {
  const id = Number(rawId);
  const child = Number.isInteger(id) ? users.findChildById(id) : null;
  if (!child) throw new HttpError(404, 'Child not found');
  const teacherId = classOf(viewer);
  if (teacherId !== null && child.teacher_id !== teacherId) {
    throw new HttpError(403, 'This child is not in your class');
  }
  return child;
}

export function listChildren(viewer) {
  return users.listChildrenWithStats(classOf(viewer)).map(({ settings, ...row }) => ({
    ...row,
    lastActive: row.lastActive ?? null,
    settings: parseSettings(settings),
  }));
}

export function listAttempts(viewer, rawId) {
  const child = findChildFor(viewer, rawId);
  return attempts.listByChild(child.id);
}

export function updateSettings(viewer, rawId, body) {
  const child = findChildFor(viewer, rawId);
  const errors = validateSettings(body);
  if (errors.length) throw new HttpError(400, 'Invalid settings', errors);
  // Only keep the known keys (ignore anything extra the client sent).
  const clean = Object.fromEntries(Object.keys(SETTING_OPTIONS).map((k) => [k, body[k]]));
  users.updateSettings(child.id, clean);
  audit.record('settings.updated', viewer, `child ${child.id} (${child.name}): ${JSON.stringify(clean)}`);
  return { settings: clean };
}
