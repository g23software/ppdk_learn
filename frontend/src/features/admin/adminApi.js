// Admin calls (shared/API.md #12-15, #17). Same session and error handling as the teacher pages.
// Activity content (teachers and admins) is in ../content/contentApi.js.
import { request } from '../teacher-dashboard/api.js';

const json = async (path, options) => (await request(path, options)).json();
const send = (method, body) => ({ method, body: JSON.stringify(body) });

export const getOptions = () => json('/admin/options');
export const getUsers = () => json('/admin/users');
export const createUser = (body) => json('/admin/users', send('POST', body));
export const updateUser = (id, body) => json(`/admin/users/${id}`, send('PATCH', body));
export const getAudit = (event) => json(`/admin/audit${event ? `?event=${encodeURIComponent(event)}` : ''}`);

