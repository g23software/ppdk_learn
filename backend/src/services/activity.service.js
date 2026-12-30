// The activity list as the server knows it (#5).
// Children only get the activities that are switched on; staff see all, with the switch.
import * as activities from '../repositories/activity.repository.js';

export function listActivities(viewer) {
  const all = activities.listActivities();
  if (viewer?.role === 'child') return all.filter((a) => a.enabled).map(({ enabled, ...a }) => a);
  return all;
}
