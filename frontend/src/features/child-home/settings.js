// Sensory profile for the home screen.
//
// The logged-in child already carries settings from POST /api/auth/child-login
// (shared/API.md). Missing keys use DEFAULT_SETTINGS in shared/contract.js.
//
// The accessibility module (frontend/src/accessibility/) is not built yet.
// When it exports readChildSettings(user), this screen will use that result
// instead of reading the session profile itself.

import { DEFAULT_SETTINGS } from '../../../../shared/contract.js';

const settingsLoaders = import.meta.glob('../../accessibility/settings.js');
const loadSettingsModule = settingsLoaders['../../accessibility/settings.js'];

export function loadAccessibilitySettings() {
  if (!loadSettingsModule) return Promise.resolve(null);
  return loadSettingsModule().catch(() => null);
}

function pick(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

export function readChildSettings(user, settingsModule) {
  const fromModule = settingsModule?.readChildSettings?.(user);
  const source = fromModule && typeof fromModule === 'object' ? fromModule : user?.settings;
  const merged = { ...DEFAULT_SETTINGS, ...(source && typeof source === 'object' ? source : {}) };
  return {
    sound: merged.sound === true,
    animation: pick(merged.animation, ['full', 'reduced', 'none'], DEFAULT_SETTINGS.animation),
    buttonSize: pick(merged.buttonSize, ['large', 'xlarge'], DEFAULT_SETTINGS.buttonSize),
    theme: pick(merged.theme, ['calm', 'high-contrast'], DEFAULT_SETTINGS.theme),
  };
}
