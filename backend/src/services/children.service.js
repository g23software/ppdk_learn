// Teacher-side rules for children: list, attempts, sensory settings (#8-10).
import { HttpError } from '../api/http-error.js';
import { validateSettings, SETTING_OPTIONS } from '../../../shared/contract.js';
import * as users from '../repositories/user.repository.js';
import * as attempts from '../repositories/attempt.repository.js';
import { parseSettings } from './settings.js';

// The :id from the URL. Anything that is not a child id is simply "not found".
function findChildOr404(rawId) {
  const id = Number(rawId);
  const child = Number.isInteger(id) ? users.findChildById(id) : null;
  if (!child) throw new HttpError(404, 'Child not found');
  return child;
}

export function listChildren() {
  return users.listChildrenWithStats().map(({ settings, ...row }) => ({
    ...row,
    lastActive: row.lastActive ?? null,
    settings: parseSettings(settings),
  }));
}

export function listAttempts(rawId) {
  const child = findChildOr404(rawId);
  return attempts.listByChild(child.id);
}

export function updateSettings(rawId, body) {
  const child = findChildOr404(rawId);
  const errors = validateSettings(body);
  if (errors.length) throw new HttpError(400, 'Invalid settings', errors);
  // Only keep the known keys (ignore anything extra the client sent).
  const clean = Object.fromEntries(Object.keys(SETTING_OPTIONS).map((k) => [k, body[k]]));
  users.updateSettings(child.id, clean);
  return { settings: clean };
}
