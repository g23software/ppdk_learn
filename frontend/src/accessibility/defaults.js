// Sensory defaults for PPDK Learn.
//
// The stored shape is the shared contract (shared/contract.js), which the
// backend, the teacher settings page and the child home already use:
//   sound:      true | false          (on / off)
//   animation:  "full" | "reduced" | "none"
//   buttonSize: "large" | "xlarge"    ("xlarge" means extra-large)
//   theme:      "calm" | "high-contrast"
//
// DEFAULT_SETTINGS.animation is "full" because that is the contract default.
// A missing profile must not become "reduced" here and "full" on the teacher
// page. "reduced" is a saved choice, not the fallback.

import { DEFAULT_SETTINGS, SETTING_OPTIONS } from '../../../shared/contract.js';

export { DEFAULT_SETTINGS, SETTING_OPTIONS };

// Keep these numbers identical to accessibility.css.
export const BUTTON_MIN_PX = Object.freeze({
  large: 64,
  xlarge: 96,
});

export const FONT_PX = Object.freeze({
  large: 20,
  xlarge: 24,
});

export const ANIMATION_MS = Object.freeze({
  full: 220,
  reduced: 80,
  none: 0,
});

const SOUND_ON = new Set([true, 'true', 'on', 'ON', 1, '1']);
const SOUND_OFF = new Set([false, 'false', 'off', 'OFF', 0, '0']);

const BUTTON_ALIASES = Object.freeze({
  large: 'large',
  xlarge: 'xlarge',
  'extra-large': 'xlarge',
  extraLarge: 'xlarge',
});

export function cloneSettings(settings) {
  return {
    sound: settings.sound === true,
    animation: settings.animation,
    buttonSize: settings.buttonSize,
    theme: settings.theme,
  };
}

export function sameSettings(a, b) {
  return Boolean(a) && Boolean(b)
    && a.sound === b.sound
    && a.animation === b.animation
    && a.buttonSize === b.buttonSize
    && a.theme === b.theme;
}

function pick(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

// One field. Returns the contract value, or null when the key is unknown.
export function parseSetting(key, value) {
  if (key === 'sound') {
    const sound = typeof value === 'string' ? value.toLowerCase() : value;
    if (SOUND_ON.has(sound)) return true;
    if (SOUND_OFF.has(sound)) return false;
    return null;
  }
  if (key === 'buttonSize') {
    const mapped = BUTTON_ALIASES[value];
    return mapped && SETTING_OPTIONS.buttonSize.includes(mapped) ? mapped : null;
  }
  if (key === 'animation') {
    return pick(value, SETTING_OPTIONS.animation, null);
  }
  if (key === 'theme') {
    return pick(value, SETTING_OPTIONS.theme, null);
  }
  return null;
}

// Fills any missing or unknown field from DEFAULT_SETTINGS.
// Accepts the words used in the assignment ("on", "off", "extra-large")
// and stores the contract values.
export function normalizeSettings(input) {
  const source = input && typeof input === 'object' ? input : {};
  const sound = parseSetting('sound', source.sound);
  const animation = parseSetting('animation', source.animation);
  const buttonSize = parseSetting('buttonSize', source.buttonSize);
  const theme = parseSetting('theme', source.theme);
  return {
    sound: sound === null ? DEFAULT_SETTINGS.sound : sound,
    animation: animation === null ? DEFAULT_SETTINGS.animation : animation,
    buttonSize: buttonSize === null ? DEFAULT_SETTINGS.buttonSize : buttonSize,
    theme: theme === null ? DEFAULT_SETTINGS.theme : theme,
  };
}

// Browser "reduce motion" must not leave a full-motion profile in force.
// "none" stays off. "reduced" stays reduced. "full" steps down to "reduced".
export function effectiveAnimation(preference, reducedMotion) {
  const animation = parseSetting('animation', preference) ?? DEFAULT_SETTINGS.animation;
  if (animation === 'none') return 'none';
  if (reducedMotion && animation === 'full') return 'reduced';
  return animation;
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
