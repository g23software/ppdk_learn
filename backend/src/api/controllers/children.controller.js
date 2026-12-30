import * as childrenService from '../../services/children.service.js';

export function listChildren(req, res) {
  res.json(childrenService.listChildren(req.user));
}

export function listAttempts(req, res) {
  res.json(childrenService.listAttempts(req.user, req.params.id));
}

export function updateSettings(req, res) {
  res.json(childrenService.updateSettings(req.user, req.params.id, req.body));
}
