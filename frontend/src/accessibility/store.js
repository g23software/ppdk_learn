// One sensory profile for the whole app.
// The provider, the hook and plain modules (audio, activities) all read it.

import { applySensory } from './apply.js';
import {
  cloneSettings,
  effectiveAnimation,
  normalizeSettings,
  parseSetting,
  prefersReducedMotion,
  sameSettings,
} from './defaults.js';
import {
  clearLocalSettings,
  readAuthenticatedChild,
  resolveChildProfile,
  saveLocalSettings,
} from './persistence.js';

const listeners = new Set();

function createSnapshot(profile, reducedMotion) {
  const settings = cloneSettings(profile.settings);
  return {
    childId: profile.childId,
    settings,
    source: profile.source,
    serverBacked: Boolean(profile.serverBacked),
    reducedMotion: Boolean(reducedMotion),
    effectiveAnimation: effectiveAnimation(settings.animation, reducedMotion),
  };
}

let snapshot = createSnapshot(
  { childId: null, settings: normalizeSettings(null), source: 'default', serverBacked: false },
  false,
);
let pinned = false;
let dirty = false;
let runtimeInstalled = false;
let timer = 0;
let publishQueued = false;
let queuedUser;

function sameSnapshot(a, b) {
  return a.childId === b.childId
    && a.source === b.source
    && a.serverBacked === b.serverBacked
    && a.reducedMotion === b.reducedMotion
    && a.effectiveAnimation === b.effectiveAnimation
    && sameSettings(a.settings, b.settings);
}

function commit(next) {
  if (sameSnapshot(snapshot, next)) return;
  snapshot = next;
  applySensory(snapshot);
  for (const listener of listeners) listener();
}

export function getSnapshot() {
  return snapshot;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Apply a child's saved profile.
// pin: keep this child even if the session changes (preview and explicit user prop).
// force: drop an in-memory edit and use the saved profile again.
export function loadChild(user, reducedMotion = prefersReducedMotion(), options = {}) {
  if (options.pin) pinned = true;
  const profile = resolveChildProfile(user && user.id != null ? user : null);
  const keepEdit = dirty
    && !options.force
    && !options.pin
    && profile.childId === snapshot.childId;
  if (keepEdit) {
    commit(createSnapshot({
      childId: snapshot.childId,
      settings: snapshot.settings,
      source: snapshot.source,
      serverBacked: snapshot.serverBacked,
    }, reducedMotion));
    return getSnapshot();
  }
  dirty = false;
  if (profile.serverBacked) clearLocalSettings(profile.childId);
  commit(createSnapshot(profile, reducedMotion));
  return getSnapshot();
}

export function unpinChild() {
  pinned = false;
  dirty = false;
}

export function syncFromSession() {
  if (pinned) return getSnapshot();
  const child = readAuthenticatedChild();
  const nextId = child?.id ?? null;
  if (dirty && nextId === snapshot.childId) return getSnapshot();
  return loadChild(child, prefersReducedMotion());
}

export function setReducedMotion(reducedMotion) {
  commit(createSnapshot({
    childId: snapshot.childId,
    settings: snapshot.settings,
    source: snapshot.source,
    serverBacked: snapshot.serverBacked,
  }, reducedMotion));
}

function writeLive(settings) {
  let source = snapshot.source;
  if (snapshot.childId != null && !snapshot.serverBacked) {
    saveLocalSettings(snapshot.childId, settings);
    source = 'local';
  } else if (snapshot.childId != null) {
    dirty = true;
    source = 'session';
  }
  commit(createSnapshot({
    childId: snapshot.childId,
    settings,
    source,
    serverBacked: snapshot.serverBacked,
  }, snapshot.reducedMotion));
}

// Unknown keys and unknown values are ignored.
// "on" / "off" and "extra-large" are accepted and stored as contract values.
export function updateSetting(key, value) {
  const parsed = parseSetting(key, value);
  if (parsed === null) return false;
  writeLive({ ...snapshot.settings, [key]: parsed });
  return true;
}

export function replaceSettings(partial) {
  const settings = normalizeSettings({
    ...snapshot.settings,
    ...(partial && typeof partial === 'object' ? partial : {}),
  });
  writeLive(settings);
  return getSnapshot().settings;
}

export function shouldPlaySound(settings = snapshot.settings) {
  return settings?.sound === true;
}

export function playIfEnabled(play) {
  if (!shouldPlaySound()) return false;
  if (typeof play === 'function') play();
  return true;
}

export function sensoryDataProps(settings = snapshot.settings, motion = snapshot.effectiveAnimation) {
  return {
    'data-theme': settings.theme,
    'data-button-size': settings.buttonSize,
    'data-animation': motion,
    'data-sound': settings.sound ? 'on' : 'off',
  };
}

function flushQueuedUser() {
  publishQueued = false;
  const user = queuedUser;
  queuedUser = undefined;
  if (pinned) return;
  loadChild(user && user.id != null ? user : readAuthenticatedChild(), prefersReducedMotion());
}

// Called by child home during render. The document update waits until after render.
export function readChildSettings(user) {
  try {
    installSensoryRuntime();
    const profile = resolveChildProfile(user && user.id != null ? user : null);
    if (dirty && profile.childId != null && profile.childId === snapshot.childId) {
      return cloneSettings(snapshot.settings);
    }
    queuedUser = user && user.id != null ? user : null;
    if (!publishQueued) {
      publishQueued = true;
      queueMicrotask(flushQueuedUser);
    }
    return cloneSettings(profile.settings);
  } catch {
    return cloneSettings(normalizeSettings(null));
  }
}

export function installSensoryRuntime() {
  if (runtimeInstalled || typeof window === 'undefined') return;
  runtimeInstalled = true;

  const media = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  const onMotion = () => {
    if (media) setReducedMotion(media.matches);
  };
  if (media) {
    if (typeof media.addEventListener === 'function') media.addEventListener('change', onMotion);
    else if (typeof media.addListener === 'function') media.addListener(onMotion);
  }

  window.addEventListener('focus', syncFromSession);
  window.addEventListener('storage', (event) => {
    if (!event.key || event.key.startsWith('ppdk.sensory.') || event.key === 'ppdk.child') {
      dirty = false;
      syncFromSession();
    }
  });
  timer = window.setInterval(() => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    syncFromSession();
  }, 1000);

  syncFromSession();
}

export function resetSensoryStateForTests() {
  if (timer) window.clearInterval(timer);
  timer = 0;
  pinned = false;
  dirty = false;
  runtimeInstalled = false;
  publishQueued = false;
  queuedUser = undefined;
  snapshot = createSnapshot(
    { childId: null, settings: normalizeSettings(null), source: 'default', serverBacked: false },
    false,
  );
}
