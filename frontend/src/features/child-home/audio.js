// Home-screen sounds.
//
// Member 5 owns frontend/src/services/audio-manager.js. This file only calls
// it. Expected exports, any that exist:
//   playTap()          or play('tap')
//   speak(text)        or say(text)
//
// Until that file exists, a short tap and the browser speech voice are used
// so the home screen still gives audio feedback. This is not a second audio
// manager: delete the fallback once Member 5's functions are present.

const managerLoaders = import.meta.glob('../../services/audio-manager.js');
const loadManager = managerLoaders['../../services/audio-manager.js'];

let manager;

export function bindAudioManager() {
  if (!loadManager || manager) return;
  loadManager()
    .then((mod) => {
      manager = mod;
    })
    .catch(() => {
      manager = null;
    });
}

function localTap() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = localTap.ctx ?? new AudioCtx();
    localTap.ctx = ctx;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 523;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.04, ctx.currentTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.09);
  } catch {
    // Audio can be blocked. The written instruction stays on screen.
  }
}

function localSpeak(text) {
  try {
    if (!text || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Speech can be missing. The written instruction stays on screen.
  }
}

export function playActionSound() {
  if (typeof manager?.playTap === 'function') {
    manager.playTap();
    return;
  }
  if (typeof manager?.play === 'function') {
    manager.play('tap');
    return;
  }
  localTap();
}

export function speakInstruction(text) {
  if (typeof manager?.speak === 'function') {
    manager.speak(text);
    return;
  }
  if (typeof manager?.say === 'function') {
    manager.say(text);
    return;
  }
  localSpeak(text);
}
