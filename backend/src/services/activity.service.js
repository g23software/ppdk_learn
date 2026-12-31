// The activity list as the server knows it (#5).
// Children only get the activities that are switched on AND assigned to them, each with
// its difficulty; staff see all, with the switch. Everyone gets the uploaded media links.
import { DEFAULT_DIFFICULTY } from '../../../shared/contract.js';
import * as activities from '../repositories/activity.repository.js';
import * as media from '../repositories/media.repository.js';
import * as plans from '../repositories/plan.repository.js';

// The ?v= part changes when a file is replaced, so tablets never show a stale cached copy.
export const mediaUrl = (id, kind, version) =>
  version ? `/api/media/${encodeURIComponent(id)}/${kind}?v=${encodeURIComponent(version)}` : null;

function withMedia(list) {
  const versions = media.versions();
  return list.map((a) => {
    const v = versions.get(a.id) ?? {};
    return { ...a, imageUrl: mediaUrl(a.id, 'image', v.image), audioUrl: mediaUrl(a.id, 'audio', v.audio) };
  });
}

export function listActivities(viewer) {
  const all = withMedia(activities.listActivities());
  if (viewer?.role !== 'child') return all;
  const plan = plans.planFor(viewer.userId);
  return all
    .filter((a) => a.enabled && (plan.get(a.id)?.assigned ?? true))
    .map(({ enabled, ...a }) => ({ ...a, difficulty: plan.get(a.id)?.difficulty ?? DEFAULT_DIFFICULTY }));
}
