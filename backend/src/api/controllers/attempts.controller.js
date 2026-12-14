import * as attemptService from '../../services/attempt.service.js';

export function saveBatch(req, res) {
  // childId comes from the verified token, NEVER from the request body.
  const result = attemptService.saveBatch(req.user.userId, req.body);
  res.json(result);
}
