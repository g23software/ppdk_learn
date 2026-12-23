import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { AccessibilityContext } from './useAccessibility.js';
import {
  getSnapshot,
  installSensoryRuntime,
  loadChild,
  replaceSettings,
  subscribe,
  syncFromSession,
  unpinChild,
  updateSetting,
} from './store.js';
import './accessibility.css';

// Holds the signed-in child's sensory profile and applies it to <html>.
// Pass `user` when the screen already has the child from login.
// Leave `user` unset to follow the child session in sessionStorage.
export default function AccessibilityProvider({ children, user }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const userRef = useRef(user);
  const followedProp = useRef(false);
  userRef.current = user;
  const userKey = user == null
    ? null
    : `${user.id ?? ''}:${user.settings?.sound}:${user.settings?.animation}:${user.settings?.buttonSize}:${user.settings?.theme}`;

  useEffect(() => {
    installSensoryRuntime();
  }, []);

  useEffect(() => {
    const current = userRef.current;
    if (current == null) {
      if (!followedProp.current) return;
      followedProp.current = false;
      unpinChild();
      syncFromSession();
      return;
    }
    followedProp.current = true;
    loadChild(current, undefined, { pin: true });
  }, [userKey]);

  const api = useMemo(() => ({
    settings: snapshot.settings,
    effectiveAnimation: snapshot.effectiveAnimation,
    reducedMotion: snapshot.reducedMotion,
    childId: snapshot.childId,
    source: snapshot.source,
    soundEnabled: snapshot.settings.sound === true,
    updateSetting,
    replaceSettings,
  }), [snapshot]);

  return (
    <AccessibilityContext.Provider value={api}>
      {children}
    </AccessibilityContext.Provider>
  );
}
