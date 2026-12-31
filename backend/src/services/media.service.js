// F8: pictures and audio clips for activities. Upload and removal are admin only;
// reading is public, because <img> and <audio> on the tablet cannot send a token
// and the files are teaching material, not personal data.
import { MEDIA_MAX_BYTES, MEDIA_TYPES } from '../../../shared/contract.js';
import { HttpError } from '../api/http-error.js';
import * as activities from '../repositories/activity.repository.js';
import * as media from '../repositories/media.repository.js';
import * as audit from './audit.service.js';
import { mediaUrl } from './activity.service.js';

function check(id, kind) {
  if (!(kind in MEDIA_TYPES)) throw new HttpError(404, 'Not found');
  if (!activities.findActivity(id)) throw new HttpError(404, 'Activity not found');
}

export function save(actor, id, kind, contentType, data) {
  check(id, kind);
  const mime = String(contentType ?? '').split(';')[0].trim().toLowerCase();
  if (!MEDIA_TYPES[kind].includes(mime)) {
    throw new HttpError(415, `${kind} must be one of: ${MEDIA_TYPES[kind].join(', ')}`);
  }
  if (!Buffer.isBuffer(data) || data.length === 0) throw new HttpError(400, 'The file is empty');
  if (data.length > MEDIA_MAX_BYTES[kind]) {
    throw new HttpError(413, `${kind} must be at most ${MEDIA_MAX_BYTES[kind] / 1024 / 1024} MB`);
  }
  const updatedAt = new Date().toISOString();
  media.save({ activityId: id, kind, mime, data, updatedAt });
  audit.record('admin.media.updated', actor, `${id}: ${kind} uploaded (${mime}, ${Math.round(data.length / 1024)} KB)`);
  return { kind, url: mediaUrl(id, kind, updatedAt) };
}

export function remove(actor, id, kind) {
  check(id, kind);
  if (!media.remove(id, kind)) throw new HttpError(404, `This activity has no ${kind}`);
  audit.record('admin.media.updated', actor, `${id}: ${kind} removed`);
}

export function get(id, kind) {
  const file = kind in MEDIA_TYPES ? media.get(id, kind) : null;
  if (!file) throw new HttpError(404, 'Not found');
  return file;
}
