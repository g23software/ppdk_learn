// A child's own stars and badges (#7). Badges are worked out from the attempts,
// so they can never get out of step with the stars.
import * as attempts from '../repositories/attempt.repository.js';

const BADGES = [
  { id: 'first-activity', earned: ({ count }) => count >= 1 },
  { id: 'ten-stars', earned: ({ stars }) => stars >= 10 },
  { id: 'fifty-stars', earned: ({ stars }) => stars >= 50 },
];

export function getRewards(childId) {
  const totals = { stars: attempts.totalStars(childId), count: attempts.countByChild(childId) };
  return {
    totalStars: totals.stars,
    badges: BADGES.filter((b) => b.earned(totals)).map((b) => b.id),
  };
}
