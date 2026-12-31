// Stars and badges. Activity stars come from the attempts, bonus stars from the teacher,
// so the totals can never get out of step with what happened.
import * as attempts from '../repositories/attempt.repository.js';
import * as bonus from '../repositories/bonus.repository.js';

const BADGES = [
  { id: 'first-activity', earned: ({ count }) => count >= 1 },
  { id: 'ten-stars', earned: ({ stars }) => stars >= 10 },
  { id: 'fifty-stars', earned: ({ stars }) => stars >= 50 },
];

function totals(childId) {
  const activityStars = attempts.totalStars(childId);
  const bonusStars = bonus.totalByChild(childId);
  return { activityStars, bonusStars, stars: activityStars + bonusStars, count: attempts.countByChild(childId) };
}

// #7: what the child sees.
export function getRewards(childId) {
  const t = totals(childId);
  return { totalStars: t.stars, badges: BADGES.filter((b) => b.earned(t)).map((b) => b.id) };
}

// #20: what the teacher sees, with the bonus history.
export function getRewardDetails(childId) {
  const t = totals(childId);
  return {
    totalStars: t.stars,
    activityStars: t.activityStars,
    bonusStars: t.bonusStars,
    badges: BADGES.filter((b) => b.earned(t)).map((b) => b.id),
    bonuses: bonus.listByChild(childId),
  };
}
