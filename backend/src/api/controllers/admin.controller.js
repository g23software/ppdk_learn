import * as admin from '../../services/admin.service.js';
import * as audit from '../../services/audit.service.js';
import * as activityService from '../../services/activity.service.js';
import * as media from '../../services/media.service.js';
import { MEDIA_MAX_BYTES, MEDIA_TYPES } from '../../../../shared/contract.js';

export const listUsers = (req, res) => res.json(admin.listUsers());
export const createUser = (req, res) => res.status(201).json(admin.createUser(req.user, req.body));
export const updateUser = (req, res) => res.json(admin.updateUser(req.user, req.params.id, req.body));
export const listActivities = (req, res) => res.json(activityService.listActivities(req.user));
export const updateActivity = (req, res) => res.json(admin.updateActivity(req.user, req.params.id, req.body));
export const listAudit = (req, res) => res.json(audit.list(req.query));
export const options = (req, res) => res.json({
  avatars: admin.AVATARS, categories: admin.CATEGORIES, events: audit.EVENTS,
  mediaTypes: MEDIA_TYPES, mediaMaxBytes: MEDIA_MAX_BYTES,
});
export const saveMedia = (req, res) =>
  res.json(media.save(req.user, req.params.id, req.params.kind, req.get('Content-Type'), req.body));
export const removeMedia = (req, res) => {
  media.remove(req.user, req.params.id, req.params.kind);
  res.status(204).end();
};
