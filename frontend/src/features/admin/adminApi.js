// Admin calls (shared/API.md #12-17, #22-23). Same session and error handling as the teacher pages.
import { request } from '../teacher-dashboard/api.js';

const json = async (path, options) => (await request(path, options)).json();
const send = (method, body) => ({ method, body: JSON.stringify(body) });

export const getOptions = () => json('/admin/options');
export const getUsers = () => json('/admin/users');
export const createUser = (body) => json('/admin/users', send('POST', body));
export const updateUser = (id, body) => json(`/admin/users/${id}`, send('PATCH', body));
export const getAllActivities = () => json('/admin/activities');
export const updateActivity = (id, body) => json(`/admin/activities/${encodeURIComponent(id)}`, send('PATCH', body));
export const getAudit = (event) => json(`/admin/audit${event ? `?event=${encodeURIComponent(event)}` : ''}`);

// #22-23 — the file itself is the body; its type goes in Content-Type.
export const uploadMedia = (id, kind, file) =>
  json(`/admin/activities/${encodeURIComponent(id)}/media/${kind}`, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
export const removeMedia = (id, kind) =>
  request(`/admin/activities/${encodeURIComponent(id)}/media/${kind}`, { method: 'DELETE' });
