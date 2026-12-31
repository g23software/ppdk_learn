// Teacher-side calls to the backend (shared/API.md endpoints 4, 8-11).
// While an endpoint is not merged yet the server answers 404, so we fall back
// to the fake data in mockData.js and set usingMock = true (shown as a banner).
import { DEFAULT_SETTINGS } from '../../../../shared/contract.js';
import { mockChildren, mockAttempts, mockSettings, mockActivities } from './mockData.js';

const SESSION_KEY = 'ppdk.teacher';

export const session = {
  get() {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch { return null; }
  },
  save(data) { sessionStorage.setItem(SESSION_KEY, JSON.stringify(data)); },
  clear() { sessionStorage.removeItem(SESSION_KEY); },
};

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export let usingMock = false;

// Teachers and admins share the staff login and these pages; admins also get the admin pages.
export const STAFF_ROLES = ['teacher', 'admin'];

export async function request(path, options = {}) {
  const token = session.get()?.token;
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.error || `Request failed (${res.status})`);
  }
  return res;
}

// Runs the real call; returns the mock only when the endpoint itself does not exist
// (the server's catch-all answers 404 "Not found"). A real 404 such as
// "Child not found" is a real error and must reach the page.
async function withMock(realCall, mock) {
  try {
    return await realCall();
  } catch (err) {
    if (err.status !== 404 || err.message !== 'Not found') throw err;
    usingMock = true;
    return mock();
  }
}

// #4
export async function staffLogin(username, password) {
  const res = await request('/auth/staff-login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!STAFF_ROLES.includes(data.user?.role)) throw new ApiError(403, 'This login is for teachers and admins only');
  session.save(data);
  return data;
}

// #5 — the activity registry as the server knows it
export const getActivities = () =>
  withMock(async () => (await request('/activities')).json(), () => mockActivities);

// #8
export const getChildren = () =>
  withMock(async () => (await request('/children')).json(), () => mockChildren);

// #9
export const getChildAttempts = (childId) =>
  withMock(
    async () => (await request(`/children/${childId}/attempts`)).json(),
    () => {
      if (!(childId in mockAttempts)) throw new ApiError(404, 'Child not found');
      return mockAttempts[childId];
    },
  );

// The contract has no "get settings" endpoint yet; GET /api/children may carry
// `settings` per child once the leader adds it. Until then use the mock/defaults.
export function getChildSettings(child) {
  return { ...DEFAULT_SETTINGS, ...(mockSettings[child.id] ?? {}), ...(child.settings ?? {}) };
}

// #10
export const saveChildSettings = (childId, settings) =>
  withMock(
    async () => (await request(`/children/${childId}/settings`, {
      method: 'PUT',
      body: JSON.stringify(settings),
    })).json(),
    () => {
      mockSettings[childId] = { ...settings };
      return { settings };
    },
  );

// #11 — downloads the CSV file. Mock builds the same columns from mock data.
export async function downloadAttemptsCsv() {
  const text = await withMock(
    async () => (await request('/reports/attempts.csv')).text(),
    () => buildMockCsv(),
  );
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `ppdk-attempts-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

const csvCell = (value) => {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

function buildMockCsv() {
  const rows = [['child', 'activity', 'score', 'stars', 'durationSeconds', 'date']];
  for (const child of mockChildren) {
    for (const a of mockAttempts[child.id] ?? []) {
      rows.push([child.name, a.activityTitle, a.score, a.stars, (a.durationMs / 1000).toFixed(1), a.createdAt]);
    }
  }
  return rows.map((r) => r.map(csvCell).join(',')).join('\n') + '\n';
}

const sendJson = (method, body) => ({ method, body: JSON.stringify(body) });

// #18-19 — which activities a child gets, and how hard
export const getChildPlan = async (childId) => (await request(`/children/${childId}/plan`)).json();
export const saveChildPlan = async (childId, activities) =>
  (await request(`/children/${childId}/plan`, sendJson('PUT', { activities }))).json();

// #20-21 — stars, badges and the teacher's bonus stars
export const getChildRewards = async (childId) => (await request(`/children/${childId}/rewards`)).json();
export const giveBonusStars = async (childId, stars, reason) =>
  (await request(`/children/${childId}/rewards`, sendJson('POST', { stars, reason }))).json();
