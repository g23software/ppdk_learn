// authenticate: who are you?  authorize: are you allowed?
import { verifyToken } from '../../services/auth.service.js';
import { HttpError } from '../http-error.js';

export function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');
  if (type !== 'Bearer' || !token) return next(new HttpError(401, 'Login required'));
  try {
    req.user = verifyToken(token); // { userId, role }
    next();
  } catch {
    next(new HttpError(401, 'Session expired, please log in again'));
  }
}

// Usage: authorize('teacher') or authorize('child', 'teacher')
export const authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user?.role) ? next() : next(new HttpError(403, 'Forbidden'));
