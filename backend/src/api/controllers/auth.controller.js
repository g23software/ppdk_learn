// Controllers only translate HTTP <-> service calls. No rules, no SQL.
import * as authService from '../../services/auth.service.js';

export function listChildren(req, res) {
  res.json(authService.listChildrenForLogin());
}

export function childLogin(req, res) {
  const { childId, pin } = req.body ?? {};
  res.json(authService.childLogin(childId, pin));
}

export function staffLogin(req, res) {
  const { username, password } = req.body ?? {};
  res.json(authService.staffLogin(username, password));
}
