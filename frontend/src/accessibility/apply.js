// Writes the active profile onto <html> so accessibility.css can respond.
// Child home and child login keep their own data attributes. This does not
// restyle those screens; it publishes the shared variables.

import { effectiveAnimation } from './defaults.js';

const ATTRIBUTES = ['theme', 'buttonSize', 'animation', 'animationPreference', 'sound', 'sensory'];

export function applySensory(state) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (state?.childId == null) {
    clearSensory(root);
    return;
  }
  const settings = state.settings;
  const motion = effectiveAnimation(settings.animation, state.reducedMotion);
  root.dataset.sensory = 'child';
  root.dataset.theme = settings.theme;
  root.dataset.buttonSize = settings.buttonSize;
  root.dataset.animation = motion;
  root.dataset.animationPreference = settings.animation;
  root.dataset.sound = settings.sound ? 'on' : 'off';
}

function clearSensory(root) {
  for (const name of ATTRIBUTES) delete root.dataset[name];
}

export function clearSensoryAttributes() {
  if (typeof document === 'undefined') return;
  clearSensory(document.documentElement);
}
