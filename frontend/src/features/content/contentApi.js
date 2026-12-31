// Activity content calls (shared/API.md #5, #16, #22-23), used by teachers and admins.
import { request } from '../teacher-dashboard/api.js';

const path = (id) => `/activities/${encodeURIComponent(id)}`;

export const getAllActivities = async () => (await request('/activities')).json();
export const updateActivity = async (id, body) =>
  (await request(path(id), { method: 'PATCH', body: JSON.stringify(body) })).json();
// The file itself is the body; its type goes in Content-Type.
export const uploadMedia = async (id, kind, file) =>
  (await request(`${path(id)}/media/${kind}`, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } })).json();
export const removeMedia = (id, kind) => request(`${path(id)}/media/${kind}`, { method: 'DELETE' });
