// F8 activity content: rename an activity, move it to a skill area, switch it on or off
// for children. Teachers and admins both do this (pictures and audio: media.service.js).
import { SKILL_AREAS } from '../../../shared/contract.js';
import { HttpError } from '../api/http-error.js';
import * as activities from '../repositories/activity.repository.js';
import * as audit from './audit.service.js';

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
    if (!SKILL_AREAS.includes(body.category)) throw new HttpError(400, `category must be one of: ${SKILL_AREAS.join(', ')}`);
    next.category = body.category;
  }
  if (body.enabled !== undefined) {
    if (typeof body.enabled !== 'boolean') throw new HttpError(400, 'enabled must be true or false');
    next.enabled = body.enabled;
  }
  activities.updateActivity(next);
  const what = ['title', 'category', 'enabled'].filter((k) => next[k] !== current[k]).map((k) => `${k}: ${current[k]} → ${next[k]}`);
  audit.record('activity.updated', actor, `${id}: ${what.join(', ') || 'no change'}`);
  return next;
}
