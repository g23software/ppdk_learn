// Turns the settings JSON stored in users.settings into a full settings object.
// Missing keys get the defaults from shared/contract.js.
import { DEFAULT_SETTINGS } from '../../../shared/contract.js';

export function parseSettings(json) {
  let saved = {};
  try { saved = JSON.parse(json || '{}'); } catch { saved = {}; }
  return { ...DEFAULT_SETTINGS, ...saved };
}
