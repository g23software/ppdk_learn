// Business rules for saving attempts sent by the offline sync queue.
import { HttpError } from '../api/http-error.js';
import { validateAttempt } from '../../../shared/contract.js';
import * as attempts from '../repositories/attempt.repository.js';

const MAX_BATCH = 100;

export function saveBatch(childId, batch) {
  if (!Array.isArray(batch) || batch.length === 0 || batch.length > MAX_BATCH) {
    throw new HttpError(400, `Body must be an array of 1-${MAX_BATCH} attempts`);
  }

  // Check EVERYTHING first. If one attempt is bad, save none,
  // so the tablet keeps its whole queue and nothing is half-saved.
  const knownActivities = attempts.listActivityIds();
  const problems = [];
  batch.forEach((a, i) => {
    const errors = validateAttempt(a);
    if (errors.length === 0 && !knownActivities.has(a.activityId)) {
      errors.push(`unknown activityId "${a.activityId}"`);
    }
    if (errors.length) problems.push({ index: i, id: a?.id, errors });
  });
  if (problems.length) throw new HttpError(400, 'Invalid attempts', problems);

  // Only copy the fields we expect (ignore anything extra the client sent).
  const clean = batch.map(a => ({
    id: a.id.toLowerCase(), activityId: a.activityId, score: a.score,
    stars: a.stars, durationMs: a.durationMs, createdAt: a.createdAt,
  }));
  return attempts.saveAttempts(childId, clean);
}
