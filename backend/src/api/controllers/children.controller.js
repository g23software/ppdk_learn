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

export function getPlan(req, res) {
  res.json(childrenService.getPlan(req.user, req.params.id));
}

export function savePlan(req, res) {
  res.json(childrenService.savePlan(req.user, req.params.id, req.body));
}

export function getRewards(req, res) {
  res.json(childrenService.getRewards(req.user, req.params.id));
}

export function giveBonus(req, res) {
  res.status(201).json(childrenService.giveBonus(req.user, req.params.id, req.body));
}
