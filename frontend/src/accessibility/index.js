// Accessibility module.
//
// React screens:
//   import AccessibilityProvider from './accessibility/AccessibilityProvider.jsx';
//   import { useAccessibility } from './accessibility/useAccessibility.js';
//
//   <AccessibilityProvider>
//     <App />
//   </AccessibilityProvider>
//
//   const { settings, updateSetting, effectiveAnimation, soundEnabled } = useAccessibility();
//
// Plain modules (audio manager, activity engine):
//   import { playIfEnabled, getSensorySettings } from './accessibility/settings.js';

export { default as AccessibilityProvider } from './AccessibilityProvider.jsx';
export { useAccessibility } from './useAccessibility.js';
export {
  ANIMATION_MS,
  BUTTON_MIN_PX,
  DEFAULT_SETTINGS,
  getSensorySettings,
  loadChild,
  playIfEnabled,
  readChildSettings,
  replaceSettings,
  sensoryDataProps,
  shouldPlaySound,
  subscribeSensory,
  updateSetting,
} from './settings.js';
