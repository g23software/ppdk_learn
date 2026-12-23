// Public entry used by Child Home.
// features/child-home/settings.js loads this file with import.meta.glob and
// calls readChildSettings(user). Keep that export name and the contract shape.
//
// Other members can import from this file without mounting React:
//
//   import { shouldPlaySound, playIfEnabled, getSensorySettings } from '../accessibility/settings.js';
//
//   function onTap() {
//     playIfEnabled(() => audioManager.playTap());
//   }
//
//   const { settings, effectiveAnimation } = getSensorySettings();
//   // settings.sound is true or false ("on" / "off")
//   // settings.animation is "full", "reduced" or "none" (the saved choice)
//   // effectiveAnimation is what should run. It is never "full" when the
//   // browser has requested reduced motion.
//   // settings.buttonSize is "large" or "xlarge" (extra-large)
//   // settings.theme is "calm" or "high-contrast"

import './accessibility.css';

export { DEFAULT_SETTINGS, BUTTON_MIN_PX, ANIMATION_MS } from './defaults.js';
export {
  getSensorySettings,
  readChildSettings,
  shouldPlaySound,
  playIfEnabled,
  updateSetting,
  replaceSettings,
  subscribeSensory,
  sensoryDataProps,
  loadChild,
} from './public.js';
