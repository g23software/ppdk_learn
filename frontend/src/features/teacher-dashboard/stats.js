// Numbers for the dashboard, worked out from GET /api/children + each child's attempts.
// Pure functions: no fetch, no React, so they are easy to test.

const DAY_MS = 24 * 60 * 60 * 1000;
export const INACTIVE_DAYS = 3;
export const LOW_SCORE = 60;

const average = (nums) => (nums.length ? Math.round(nums.reduce((a, b) => a + b, 0) / nums.length) : null);

export const daysSince = (iso, now = Date.now()) => (iso ? Math.floor((now - Date.parse(iso)) / DAY_MS) : null);

// Why a child needs the teacher's attention, or null if they are on track.
export function attentionReason(child, attempts, now = Date.now()) {
  if (!child.lastActive) return { kind: 'never', text: 'Has not played yet' };
  const idle = daysSince(child.lastActive, now);
  if (idle >= INACTIVE_DAYS) return { kind: 'inactive', text: `No activity in ${idle} days` };
  const avg = average(attempts.map((a) => a.score));
  if (avg !== null && avg < LOW_SCORE) return { kind: 'low', text: `Average score ${avg}%` };
  return null;
}

// children: [{...child, attempts: [...]}]
export function buildOverview(children, now = Date.now()) {
  const allAttempts = children.flatMap((c) => c.attempts.map((a) => ({ ...a, childId: c.id, childName: c.name })));

  const rows = children.map((c) => ({
    ...c,
    avgScore: average(c.attempts.map((a) => a.score)),
    reason: attentionReason(c, c.attempts, now),
  }));

  // Average score per activity, lowest first = where children struggle.
  const byActivity = new Map();
  for (const a of allAttempts) {
    const entry = byActivity.get(a.activityId) ?? { id: a.activityId, title: a.activityTitle, scores: [] };
    entry.scores.push(a.score);
    byActivity.set(a.activityId, entry);
  }
  const activities = [...byActivity.values()]
    .map((e) => ({ id: e.id, title: e.title, avgScore: average(e.scores), count: e.scores.length }))
    .sort((a, b) => a.avgScore - b.avgScore);

  // Attempts per day for the last 7 days, oldest first, ending today.
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 7 }, (_, i) => {
    const start = new Date(today.getTime() - (6 - i) * DAY_MS);
    return { date: start, label: start.toLocaleDateString(undefined, { weekday: 'short' }), count: 0 };
  });
  for (const a of allAttempts) {
    const t = Date.parse(a.createdAt);
    const index = Math.floor((t - days[0].date.getTime()) / DAY_MS);
    if (index >= 0 && index < 7) days[index].count += 1;
  }

  return {
    rows,
    needAttention: rows.filter((r) => r.reason),
    totalStars: rows.reduce((sum, r) => sum + r.totalStars, 0),
    totalAttempts: allAttempts.length,
    avgScore: average(allAttempts.map((a) => a.score)),
    activities,
    days,
    recent: [...allAttempts].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 5),
  };
}
