// Records security-relevant events (AD5: "denied and audited").
// Logging must never break the request it describes, so errors are only printed.
import * as audit from '../repositories/audit.repository.js';

export const EVENTS = [
  'login.success', 'login.failed', 'access.denied',
  'settings.updated', 'plan.updated', 'reward.given', 'report.exported',
  'admin.user.created', 'admin.user.updated', 'admin.activity.updated', 'admin.media.updated',
];

// actor: { userId, role } from the token, or null when nobody is logged in.
export function record(event, actor, detail = '') {
  try {
    audit.insert({
      at: new Date().toISOString(),
      userId: actor?.userId ?? null,
      role: actor?.role ?? null,
      event,
      detail: String(detail).slice(0, 300),
    });
  } catch (err) {
    console.error('Audit log write failed:', err.message);
  }
}

export function list(query = {}) {
  const event = EVENTS.includes(query.event) ? query.event : null;
  const limit = Math.min(Math.max(Number.parseInt(query.limit, 10) || 200, 1), 500);
  return audit.list({ event, limit });
}
