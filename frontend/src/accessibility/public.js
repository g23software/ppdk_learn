// Stable names for non-React callers. Split from settings.js so tests can
// import the functions without also loading the stylesheet.

import { getSnapshot, loadChild, playIfEnabled, readChildSettings, replaceSettings, sensoryDataProps, shouldPlaySound, subscribe, updateSetting } from './store.js';

export function getSensorySettings() {
  const state = getSnapshot();
  return {
    settings: state.settings,
    effectiveAnimation: state.effectiveAnimation,
    reducedMotion: state.reducedMotion,
    childId: state.childId,
    source: state.source,
    soundEnabled: state.settings.sound === true,
  };
}

export function subscribeSensory(listener) {
  return subscribe(listener);
}

export {
  loadChild,
  playIfEnabled,
  readChildSettings,
  replaceSettings,
  sensoryDataProps,
  shouldPlaySound,
  updateSetting,
};
