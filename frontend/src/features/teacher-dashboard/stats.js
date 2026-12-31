// Numbers for the teacher pages, worked out from GET /api/children, /api/activities
// and each child's attempts. Pure functions: no fetch, no React, so they are easy to test.

const DAY_MS = 24 * 60 * 60 * 1000;
export const INACTIVE_DAYS = 3;
export const LOW_SCORE = 60;

export const RANGES = [
  { id: '7', label: 'Last 7 days', days: 7 },
  { id: '30', label: 'Last 30 days', days: 30 },
  { id: 'all', label: 'All time', days: null },
];

export const average = (nums) => (nums.length ? Math.round(nums.reduce((a, b) => a + b, 0) / nums.length) : null);

export const daysSince = (iso, now = Date.now()) => (iso ? Math.floor((now - Date.parse(iso)) / DAY_MS) : null);

export const inRange = (attempts, days, now = Date.now()) =>
  days === null ? attempts : attempts.filter((a) => now - Date.parse(a.createdAt) < days * DAY_MS);

// Why a child needs the teacher's attention, or null if they are on track.
export function attentionReason(child, attempts, now = Date.now()) {
  if (!child.lastActive) return { kind: 'never', text: 'Has not played yet' };
  const idle = daysSince(child.lastActive, now);
  if (idle >= INACTIVE_DAYS) return { kind: 'inactive', text: `No activity in ${idle} days` };
  const avg = average(attempts.map((a) => a.score));
  if (avg !== null && avg < LOW_SCORE) return { kind: 'low', text: `Average score ${avg}%` };
  return null;
}

// One row per activity in the registry (plus any activity seen only in attempts).
export function activityStats(activities, attempts) {
  const rows = new Map(activities.map((a) => [a.id, { ...a, scores: [], durations: [], stars: 0 }]));
  for (const a of attempts) {
    if (!rows.has(a.activityId)) rows.set(a.activityId, { id: a.activityId, title: a.activityTitle, category: 'other', scores: [], durations: [], stars: 0 });
    const row = rows.get(a.activityId);
    row.scores.push(a.score);
    row.durations.push(a.durationMs);
    row.stars += a.stars;
  }
  return [...rows.values()].map(({ scores, durations, ...rest }) => ({
    ...rest,
    count: scores.length,
    avgScore: average(scores),
    avgSeconds: durations.length ? Math.round(average(durations) / 1000) : null,
  }));
}

// children: [{...child, attempts: [...]}]; rangeDays: number or null for all time.
export function buildOverview(children, activities, rangeDays, now = Date.now()) {
  const rows = children.map((c) => {
    const ranged = inRange(c.attempts, rangeDays, now);
    return {
      ...c,
      ranged,
      rangeStars: ranged.reduce((s, a) => s + a.stars, 0),
      avgScore: average(ranged.map((a) => a.score)),
      reason: attentionReason(c, ranged, now),
    };
  });
  const allAttempts = rows.flatMap((c) => c.ranged.map((a) => ({ ...a, childId: c.id, childName: c.name, childAvatar: c.avatar })));

  // Attempts per day for the last 7 days, oldest first, ending today.
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 7 }, (_, i) => {
    const start = new Date(today.getTime() - (6 - i) * DAY_MS);
    return { date: start, label: start.toLocaleDateString(undefined, { weekday: 'short' }), count: 0 };
  });
  for (const c of children) {
    for (const a of c.attempts) {
      const index = Math.floor((Date.parse(a.createdAt) - days[0].date.getTime()) / DAY_MS);
      if (index >= 0 && index < 7) days[index].count += 1;
    }
  }

  return {
    rows,
    needAttention: rows.filter((r) => r.reason),
    totalStars: rows.reduce((sum, r) => sum + r.rangeStars, 0),
    totalAttempts: allAttempts.length,
    avgScore: average(allAttempts.map((a) => a.score)),
    activities: activityStats(activities, allAttempts)
      .filter((a) => a.count > 0)
      .sort((a, b) => a.avgScore - b.avgScore),
    days,
    recent: [...allAttempts].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 5),
  };
}

// Same rules as backend/src/services/reward.service.js and shared/API.md (#7),
// worked out from the all-time totals in GET /api/children.
export const BADGES = [
  { id: 'first-activity', icon: '🎈', label: 'First activity', earned: (c) => c.attemptCount >= 1 },
  { id: 'ten-stars', icon: '🌟', label: '10 stars', earned: (c) => c.totalStars >= 10 },
  { id: 'fifty-stars', icon: '🏆', label: '50 stars', earned: (c) => c.totalStars >= 50 },
];
export const badgesFor = (child) => BADGES.filter((b) => b.earned(child));

// Progress per skill (activity category), from attempts and the activity list.
export function skillStats(activities, attempts) {
  const categoryOf = new Map(activities.map((a) => [a.id, a.category]));
  const rows = new Map();
  for (const a of attempts) {
    const category = categoryOf.get(a.activityId) ?? 'other';
    const row = rows.get(category) ?? { category, scores: [], stars: 0 };
    row.scores.push(a.score);
    row.stars += a.stars;
    rows.set(category, row);
  }
  return [...rows.values()]
    .map(({ scores, ...rest }) => ({ ...rest, count: scores.length, avgScore: average(scores) }))
    .sort((a, b) => a.avgScore - b.avgScore);
}
