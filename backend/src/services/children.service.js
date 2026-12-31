// Teacher-side rules for children: list, attempts, sensory settings, activity plan, rewards (#8-10, #18-21).
// A teacher only reaches the children of their own class; an admin reaches every child.
import { HttpError } from '../api/http-error.js';
import { validateSettings, SETTING_OPTIONS, DIFFICULTIES, DEFAULT_DIFFICULTY } from '../../../shared/contract.js';
import * as users from '../repositories/user.repository.js';
import * as attempts from '../repositories/attempt.repository.js';
import { parseSettings } from './settings.js';
import * as audit from './audit.service.js';
import * as activities from '../repositories/activity.repository.js';
import * as plans from '../repositories/plan.repository.js';
import * as bonus from '../repositories/bonus.repository.js';
import { getRewardDetails } from './reward.service.js';

const MAX_BONUS = 5;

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

// #18: every activity with this child's choice. Switched-off activities are listed too,
// so the teacher can see why a child does not get them.
export function getPlan(viewer, rawId) {
  const child = findChildFor(viewer, rawId);
  const plan = plans.planFor(child.id);
  return {
    activities: activities.listActivities().map((a) => ({
      id: a.id,
      title: a.title,
      category: a.category,
      enabled: a.enabled,
      assigned: plan.get(a.id)?.assigned ?? true,
      difficulty: plan.get(a.id)?.difficulty ?? DEFAULT_DIFFICULTY,
    })),
  };
}

// #19: { activities: [{ id, assigned, difficulty }] }. Activities left out keep their choice.
export function savePlan(viewer, rawId, body) {
  const child = findChildFor(viewer, rawId);
  const rows = body?.activities;
  if (!Array.isArray(rows) || rows.length === 0) throw new HttpError(400, 'activities must be a non-empty array');
  const known = new Set(activities.listActivities().map((a) => a.id));
  const errors = [];
  rows.forEach((r, i) => {
    if (!known.has(r?.id)) errors.push(`activities[${i}].id is not an activity`);
    if (typeof r?.assigned !== 'boolean') errors.push(`activities[${i}].assigned must be true or false`);
    if (!DIFFICULTIES.includes(r?.difficulty)) errors.push(`activities[${i}].difficulty must be one of: ${DIFFICULTIES.join(', ')}`);
  });
  if (errors.length) throw new HttpError(400, 'Invalid plan', errors);
  plans.savePlan(child.id, rows);
  const said = rows.map((r) => `${r.id} ${r.assigned ? r.difficulty : 'off'}`).join(', ');
  audit.record('plan.updated', viewer, `child ${child.id} (${child.name}): ${said}`);
  return getPlan(viewer, rawId);
}

// #20
export function getRewards(viewer, rawId) {
  return getRewardDetails(findChildFor(viewer, rawId).id);
}

// #21: { stars: 1-5, reason }
export function giveBonus(viewer, rawId, body) {
  const child = findChildFor(viewer, rawId);
  const stars = body?.stars;
  if (!Number.isInteger(stars) || stars < 1 || stars > MAX_BONUS) throw new HttpError(400, `stars must be a whole number from 1 to ${MAX_BONUS}`);
  const reason = typeof body?.reason === 'string' ? body.reason.trim() : '';
  if (reason.length < 1 || reason.length > 80) throw new HttpError(400, 'reason must be 1-80 characters');
  bonus.insert({ childId: child.id, givenBy: viewer.userId, stars, reason, createdAt: new Date().toISOString() });
  audit.record('reward.given', viewer, `child ${child.id} (${child.name}): +${stars} stars, "${reason}"`);
  return getRewardDetails(child.id);
}
