import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DEFAULT_SETTINGS, effectiveAnimation, normalizeSettings } from './defaults.js';
import {
  clearLocalSettings,
  loadLocalSettings,
  resolveChildProfile,
  saveLocalSettings,
  sensoryStorageKey,
  setSensoryStorageForTests,
} from './persistence.js';
import {
  getSnapshot,
  loadChild,
  playIfEnabled,
  readChildSettings,
  resetSensoryStateForTests,
  setReducedMotion,
  shouldPlaySound,
  updateSetting,
} from './store.js';

function memoryStorage() {
  const map = new Map();
  return {
    getItem(key) { return map.has(key) ? map.get(key) : null; },
    setItem(key, value) { map.set(key, String(value)); },
    removeItem(key) { map.delete(key); },
  };
}

test.beforeEach(() => {
  setSensoryStorageForTests(memoryStorage());
  resetSensoryStateForTests();
});

test('missing and invalid values fall back to the shared contract', () => {
  assert.deepEqual(normalizeSettings(null), {
    sound: true,
    animation: 'full',
    buttonSize: 'large',
    theme: 'calm',
  });
  assert.deepEqual(normalizeSettings({
    sound: 'loud',
    animation: 'wild',
    buttonSize: 'tiny',
    theme: 'neon',
  }), DEFAULT_SETTINGS);
});

test('accepts on/off and extra-large, stores contract values', () => {
  const settings = normalizeSettings({
    sound: 'off',
    animation: 'reduced',
    buttonSize: 'extra-large',
    theme: 'high-contrast',
  });
  assert.deepEqual(settings, {
    sound: false,
    animation: 'reduced',
    buttonSize: 'xlarge',
    theme: 'high-contrast',
  });
  assert.equal(normalizeSettings({ sound: 'ON' }).sound, true);
  assert.equal(normalizeSettings({ sound: false }).sound, false);
});

test('normalizing does not change the shared default object', () => {
  const copy = normalizeSettings(null);
  copy.sound = false;
  assert.equal(DEFAULT_SETTINGS.sound, true);
});

test('reduced motion steps full down and leaves none off', () => {
  assert.equal(effectiveAnimation('full', false), 'full');
  assert.equal(effectiveAnimation('full', true), 'reduced');
  assert.equal(effectiveAnimation('reduced', true), 'reduced');
  assert.equal(effectiveAnimation('none', true), 'none');
});

test('each child has a separate local profile', () => {
  loadChild({ id: 10, role: 'child' });
  updateSetting('theme', 'high-contrast');
  updateSetting('sound', 'off');
  loadChild({ id: 11, role: 'child' });
  updateSetting('theme', 'calm');
  updateSetting('buttonSize', 'extra-large');

  assert.equal(loadLocalSettings(10).theme, 'high-contrast');
  assert.equal(loadLocalSettings(10).sound, false);
  assert.equal(loadLocalSettings(11).theme, 'calm');
  assert.equal(loadLocalSettings(11).buttonSize, 'xlarge');
  assert.equal(loadLocalSettings(10).buttonSize, 'large');
});

test('a child with no server settings keeps the local fallback', () => {
  saveLocalSettings(8, {
    sound: false,
    animation: 'none',
    buttonSize: 'xlarge',
    theme: 'high-contrast',
  });
  const profile = resolveChildProfile({ id: 8, role: 'child', name: 'Preview' });
  assert.equal(profile.source, 'local');
  assert.equal(profile.settings.animation, 'none');
  loadChild({ id: 8, role: 'child' });
  assert.equal(getSnapshot().settings.buttonSize, 'xlarge');
  assert.equal(getSnapshot().source, 'local');
});

test('server settings win and the local copy is removed', () => {
  saveLocalSettings(2, {
    sound: false,
    animation: 'none',
    buttonSize: 'xlarge',
    theme: 'high-contrast',
  });
  const user = {
    id: 2,
    role: 'child',
    settings: { sound: true, animation: 'full', buttonSize: 'large', theme: 'calm' },
  };
  loadChild(user);
  assert.equal(getSnapshot().source, 'server');
  assert.equal(getSnapshot().settings.theme, 'calm');
  assert.equal(loadLocalSettings(2), null);
});

test('local storage holds only the four sensory fields', () => {
  const bin = memoryStorage();
  setSensoryStorageForTests(bin);
  saveLocalSettings(4, {
    sound: 'on',
    animation: 'reduced',
    buttonSize: 'large',
    theme: 'calm',
    token: 'secret-token',
    pin: '1234',
    name: 'Adam',
  });
  const raw = bin.getItem(sensoryStorageKey(4));
  assert.equal(raw.includes('token'), false);
  assert.equal(raw.includes('1234'), false);
  assert.equal(raw.includes('Adam'), false);
  assert.deepEqual(JSON.parse(raw), {
    sound: true,
    animation: 'reduced',
    buttonSize: 'large',
    theme: 'calm',
  });
});

test('sound off suppresses playback and sound on allows it', () => {
  loadChild({
    id: 3,
    role: 'child',
    settings: { sound: false, animation: 'reduced', buttonSize: 'xlarge', theme: 'high-contrast' },
  });
  let played = false;
  assert.equal(shouldPlaySound(), false);
  assert.equal(playIfEnabled(() => { played = true; }), false);
  assert.equal(played, false);

  assert.equal(updateSetting('sound', 'on'), true);
  assert.equal(playIfEnabled(() => { played = true; }), true);
  assert.equal(played, true);
  assert.equal(getSnapshot().source, 'session');
  assert.equal(loadLocalSettings(3), null);
});

test('unknown setting updates are ignored', () => {
  loadChild({ id: 12, role: 'child' });
  assert.equal(updateSetting('volume', 3), false);
  assert.equal(updateSetting('animation', 'wild'), false);
  assert.equal(getSnapshot().settings.animation, 'full');
});

test('browser reduced motion does not keep full motion active', () => {
  loadChild({
    id: 2,
    role: 'child',
    settings: { sound: true, animation: 'full', buttonSize: 'large', theme: 'calm' },
  });
  setReducedMotion(true);
  assert.equal(getSnapshot().settings.animation, 'full');
  assert.equal(getSnapshot().effectiveAnimation, 'reduced');
  updateSetting('animation', 'none');
  assert.equal(getSnapshot().effectiveAnimation, 'none');
  setReducedMotion(false);
  updateSetting('animation', 'full');
  assert.equal(getSnapshot().effectiveAnimation, 'full');
});

test('readChildSettings returns the contract shape and publishes it', async () => {
  const settings = readChildSettings({
    id: 2,
    role: 'child',
    settings: { sound: 'off', animation: 'full', buttonSize: 'extra-large', theme: 'calm' },
  });
  assert.deepEqual(settings, {
    sound: false,
    animation: 'full',
    buttonSize: 'xlarge',
    theme: 'calm',
  });
  await new Promise((resolve) => {
    queueMicrotask(resolve);
  });
  assert.equal(getSnapshot().childId, 2);
  assert.equal(getSnapshot().settings.sound, false);
  assert.equal(getSnapshot().settings.buttonSize, 'xlarge');
});

test('a live edit is not replaced by the saved profile on the next read', async () => {
  const user = {
    id: 2,
    role: 'child',
    settings: { sound: true, animation: 'full', buttonSize: 'large', theme: 'calm' },
  };
  loadChild(user);
  updateSetting('sound', 'off');
  const seen = readChildSettings(user);
  assert.equal(seen.sound, false);
  await new Promise((resolve) => {
    queueMicrotask(resolve);
  });
  assert.equal(getSnapshot().settings.sound, false);
});

test('child home can import readChildSettings from settings.js', () => {
  const source = readFileSync(new URL('./settings.js', import.meta.url), 'utf8');
  assert.match(source, /readChildSettings/);
  const home = readFileSync(new URL('../features/child-home/settings.js', import.meta.url), 'utf8');
  assert.match(home, /accessibility\/settings\.js/);
});

test('logged-out resolution uses the defaults', () => {
  clearLocalSettings(2);
  const profile = resolveChildProfile(null);
  assert.equal(profile.childId, null);
  assert.equal(profile.source, 'default');
  assert.deepEqual(profile.settings, DEFAULT_SETTINGS);
});
