import * as childrenService from '../../services/children.service.js';

export function listChildren(req, res) {
  res.json(childrenService.listChildren());
}

export function listAttempts(req, res) {
  res.json(childrenService.listAttempts(req.params.id));
}

export function updateSettings(req, res) {
  res.json(childrenService.updateSettings(req.params.id, req.body));
}
