import * as activityService from '../../services/activity.service.js';

export function listActivities(req, res) {
  res.json(activityService.listActivities(req.user));
}
