// Shared rules used by BOTH frontend and backend.
// Change only through a pull request reviewed by the leader.

export const ROLES = Object.freeze({ CHILD: 'child', TEACHER: 'teacher' });

export const DEFAULT_SETTINGS = Object.freeze({
  sound: true,
  animation: 'full',      // 'full' | 'reduced' | 'none'
  buttonSize: 'large',    // 'large' | 'xlarge'
  theme: 'calm',          // 'calm' | 'high-contrast'
});

export const SETTING_OPTIONS = Object.freeze({
  sound: [true, false],
  animation: ['full', 'reduced', 'none'],
  buttonSize: ['large', 'xlarge'],
  theme: ['calm', 'high-contrast'],
});

// Same rule on the tablet (instant feedback) and the server (totals).
export function starsForScore(score) {
  if (score >= 90) return 3;
  if (score >= 60) return 2;
  return 1;
}

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Returns a list of problems; an empty list means the attempt is valid.
export function validateAttempt(a) {
  const errors = [];
  if (!a || typeof a !== 'object') return ['attempt must be an object'];
  if (typeof a.id !== 'string' || !UUID_V4.test(a.id)) errors.push('id must be a UUID v4');
  if (typeof a.activityId !== 'string' || a.activityId === '') errors.push('activityId is required');
  if (!Number.isInteger(a.score) || a.score < 0 || a.score > 100) errors.push('score must be an integer 0-100');
  if (!Number.isInteger(a.stars) || a.stars < 1 || a.stars > 3) errors.push('stars must be an integer 1-3');
  if (!Number.isInteger(a.durationMs) || a.durationMs < 0) errors.push('durationMs must be a positive integer');
  if (typeof a.createdAt !== 'string' || Number.isNaN(Date.parse(a.createdAt))) errors.push('createdAt must be an ISO date');
  return errors;
}

export function validateSettings(s) {
  const errors = [];
  if (!s || typeof s !== 'object') return ['settings must be an object'];
  for (const [key, allowed] of Object.entries(SETTING_OPTIONS)) {
    if (!allowed.includes(s[key])) errors.push(`${key} must be one of: ${allowed.join(', ')}`);
  }
  return errors;
}

// F2: the six skill areas from the report. An activity belongs to one of them.
export const SKILL_AREAS = Object.freeze(['numeracy', 'literacy', 'cognitive', 'communication', 'living-skills', 'social']);

// F5: how hard an activity is for one child. The play screen reads these rules,
// so every activity gets the three levels without changing its own folder.
export const DIFFICULTIES = Object.freeze(['easy', 'normal', 'hard']);
export const DIFFICULTY_RULES = Object.freeze({
  easy: Object.freeze({ rounds: 3, choices: 2 }),
  normal: Object.freeze({ rounds: 5, choices: 3 }),
  hard: Object.freeze({ rounds: 8, choices: 3 }),
});
export const DEFAULT_DIFFICULTY = 'normal';

// F8: the files an admin may upload for an activity (no SVG: it can carry scripts).
export const MEDIA_TYPES = Object.freeze({
  image: Object.freeze(['image/png', 'image/jpeg', 'image/webp', 'image/gif']),
  audio: Object.freeze(['audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/webm', 'audio/mp4']),
});
export const MEDIA_MAX_BYTES = Object.freeze({ image: 1024 * 1024, audio: 2 * 1024 * 1024 });
