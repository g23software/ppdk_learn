import * as activityService from '../../services/activity.service.js';
import * as content from '../../services/content.service.js';
import * as media from '../../services/media.service.js';

export function listActivities(req, res) {
  res.json(activityService.listActivities(req.user));
}

export const updateActivity = (req, res) => res.json(content.updateActivity(req.user, req.params.id, req.body));

export const saveMedia = (req, res) =>
  res.json(media.save(req.user, req.params.id, req.params.kind, req.get('Content-Type'), req.body));

export function removeMedia(req, res) {
  media.remove(req.user, req.params.id, req.params.kind);
  res.status(204).end();
}
