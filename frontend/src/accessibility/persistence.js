// Per-child sensory persistence.
//
// Authoritative profile (already built by Member 1 and Member 6):
//   users.settings_json
//     → POST /api/auth/child-login returns user.settings
//     → the child session keeps that object (sessionStorage key "ppdk.child")
//     → PUT /api/children/:id/settings is teacher-only; the child sees the
//       change at the next login.
//
// This adapter does not call the API and does not write the session.
// The JWT, PIN and name are never put in localStorage.
//
// Fallback, used only when that child has no settings object yet
// (backend not ready, or a preview child):
//   localStorage key "ppdk.sensory.<childId>" = the four contract fields.
//
// When user.settings exists it always wins, and a stale fallback for that
// child is removed so a teacher change cannot be hidden.
//
// Later connection for Member 1: keep resolveChildProfile() and replace
// serverSettingsFrom() if a child-readable settings response is added.
// Do not add a second settings shape.

import { cloneSettings, normalizeSettings } from './defaults.js';

export const LOCAL_KEY_PREFIX = 'ppdk.sensory.';
export const CHILD_SESSION_KEY = 'ppdk.child';

let storageOverride = null;

export function sensoryStorageKey(childId) {
  return `${LOCAL_KEY_PREFIX}${childId}`;
}

export function setSensoryStorageForTests(storage) {
  storageOverride = storage;
}

function storage() {
  if (storageOverride) return storageOverride;
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    // Private mode can throw on access.
  }
  return null;
}

export function readAuthenticatedChild() {
  if (typeof sessionStorage === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(CHILD_SESSION_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    const user = data?.user;
    if (!user || user.role !== 'child' || user.id == null) return null;
    return user;
  } catch {
    return null;
  }
}

function serverSettingsFrom(user) {
  if (!user || user.settings == null || typeof user.settings !== 'object' || Array.isArray(user.settings)) {
    return null;
  }
  return normalizeSettings(user.settings);
}

export function loadLocalSettings(childId) {
  if (childId == null) return null;
  const bin = storage();
  if (!bin) return null;
  try {
    const raw = bin.getItem(sensoryStorageKey(childId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const body = parsed && typeof parsed === 'object' && parsed.settings ? parsed.settings : parsed;
    return normalizeSettings(body);
  } catch {
    return null;
  }
}

export function saveLocalSettings(childId, settings) {
  if (childId == null) return false;
  const bin = storage();
  if (!bin) return false;
  try {
    const safe = cloneSettings(normalizeSettings(settings));
    bin.setItem(sensoryStorageKey(childId), JSON.stringify(safe));
    return true;
  } catch {
    return false;
  }
}

export function clearLocalSettings(childId) {
  if (childId == null) return;
  const bin = storage();
  if (!bin) return;
  try {
    bin.removeItem(sensoryStorageKey(childId));
  } catch {
    // Ignore a blocked storage write.
  }
}

// Returns the profile this child should see right now.
export function resolveChildProfile(user) {
  const childId = user && user.id != null ? user.id : null;
  if (childId == null) {
    return {
      childId: null,
      settings: normalizeSettings(null),
      source: 'default',
      serverBacked: false,
    };
  }

  const server = serverSettingsFrom(user);
  if (server) {
    return { childId, settings: server, source: 'server', serverBacked: true };
  }

  const local = loadLocalSettings(childId);
  if (local) return { childId, settings: local, source: 'local', serverBacked: false };
  return { childId, settings: normalizeSettings(null), source: 'default', serverBacked: false };
}
