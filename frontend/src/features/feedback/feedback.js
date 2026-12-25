// Feedback & rewards module (M5). The ONLY thing an activity needs to call.
//
//   import { giveFeedback } from '../../features/feedback/feedback.js';
//   <button onClick={(e) => giveFeedback(isRight, e)}>
//
// The answer is checked on the tablet and feedback starts straight away, in the
// same tap handler. Saving the attempt and syncing come AFTER, never before (AD4).
// Already wired for every activity in activities/core/Choices.jsx.

import { DEFAULT_SETTINGS } from '../../../../shared/contract.js';
import { childSession } from '../auth/authApi.js';
import { playSound, setSoundOn } from '../../services/audio-manager.js';

let override = null; // set by setFeedbackSettings (e.g. the timing page)
let listener = null; // the <FeedbackLayer> on screen

// Optional: force a sensory profile. Otherwise the logged-in child's profile is used.
export function setFeedbackSettings(next) {
  override = next ? { ...DEFAULT_SETTINGS, ...next } : null;
}

// The logged-in child's sound / animation settings (from child login), or the defaults.
export function getFeedbackSettings() {
  if (override) return override;
  const user = childSession.get()?.user;
  return { ...DEFAULT_SETTINGS, ...(user?.settings ?? {}) };
}

// "full" | "reduced" | "none". The browser's "reduce motion" option always wins.
export function animationLevel() {
  const { animation } = getFeedbackSettings();
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced && animation === 'full') return 'reduced';
  return animation;
}

export function subscribeFeedback(fn) {
  listener = fn;
  return () => { if (listener === fn) listener = null; };
}

// correct: true / false. event: the tap event (used to measure the delay).
export function giveFeedback(correct, event) {
  const tapTime = event?.timeStamp ?? performance.now();
  setSoundOn(getFeedbackSettings().sound);
  playSound(correct ? 'correct' : 'tryAgain');
  listener?.({ kind: correct ? 'correct' : 'tryAgain', tapTime, id: tapTime + Math.random() });
}
