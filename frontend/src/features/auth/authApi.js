// Child login calls (shared/API.md endpoints 2 and 3).
// The token is stored the same way as the teacher session: JSON in sessionStorage.
// A separate key is used so a child session does not replace a teacher session.

const SESSION_KEY = 'ppdk.child';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const childSession = {
  get() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  },
  save(data) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
  },
  clear() {
    sessionStorage.removeItem(SESSION_KEY);
  },
};

export function childAuthHeaders() {
  const token = childSession.get()?.token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

// #2 GET /api/auth/children — names and avatars only.
export async function fetchChildProfiles() {
  const data = await request('/auth/children');
  if (!Array.isArray(data)) throw new ApiError(500, 'Unexpected response');
  return data;
}

// #3 POST /api/auth/child-login — child id + PIN, returns { token, user }.
export async function loginChild(childId, pin) {
  const data = await request('/auth/child-login', {
    method: 'POST',
    body: JSON.stringify({ childId: Number(childId), pin }),
  });
  if (!data?.token || data.user?.role !== 'child') {
    throw new ApiError(403, 'This login is for children only');
  }
  childSession.save(data);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('ppdk:child-session-ready'));
  }
  return data;
}
