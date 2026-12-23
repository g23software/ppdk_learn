import { createContext, useContext, useSyncExternalStore } from 'react';
import { getSnapshot, replaceSettings, subscribe, updateSetting } from './store.js';

export const AccessibilityContext = createContext(null);

function apiFrom(snapshot) {
  return {
    settings: snapshot.settings,
    effectiveAnimation: snapshot.effectiveAnimation,
    reducedMotion: snapshot.reducedMotion,
    childId: snapshot.childId,
    source: snapshot.source,
    soundEnabled: snapshot.settings.sound === true,
    updateSetting,
    replaceSettings,
  };
}

// Works inside AccessibilityProvider and also on its own, because every
// caller shares the same store. Mount the provider so the profile is applied
// on screens that do not import settings.js themselves.
export function useAccessibility() {
  const provided = useContext(AccessibilityContext);
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  if (provided) return provided;
  return apiFrom(snapshot);
}
