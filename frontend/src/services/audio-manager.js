// Audio manager (M5, AD4: feedback under 100 ms).
//
// Idea: every feedback sound is made ONCE, at app start, and kept in memory as an
// AudioBuffer. When the child taps, we only start a buffer that is already decoded:
// no file to download, no decoding, no network call between the tap and the sound.
//
// The sounds are generated in code (soft sine tones), so there are no audio files
// to cache, no copyright question, and they work offline from the first load.

let ctx = null;          // the Web Audio context (one for the whole app)
const buffers = {};      // name -> AudioBuffer, ready to play
let soundOn = true;      // follows the child's sensory setting "sound"

// Each sound is a short list of notes: [frequency in Hz, start s, length s].
// Gentle and short on purpose: these children can be sensitive to loud or harsh noise.
const SOUNDS = {
  tap: [[660, 0, 0.06]],
  correct: [[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.2]],   // C5 E5 G5, going up
  tryAgain: [[392, 0, 0.18], [349, 0.15, 0.22]],                  // soft, going down
  star: [[1047, 0, 0.08], [1319, 0.07, 0.08], [1568, 0.14, 0.16]],
};

function buildBuffer(notes) {
  const rate = ctx.sampleRate;
  const total = Math.max(...notes.map(([, start, len]) => start + len)) + 0.05;
  const buffer = ctx.createBuffer(1, Math.ceil(total * rate), rate);
  const data = buffer.getChannelData(0);
  for (const [freq, start, len] of notes) {
    const from = Math.floor(start * rate);
    const count = Math.floor(len * rate);
    for (let i = 0; i < count; i++) {
      const t = i / rate;
      // Short fade in and a longer fade out, so there is no "click".
      const envelope = Math.min(1, t / 0.01) * Math.max(0, 1 - t / len);
      data[from + i] += 0.25 * envelope * Math.sin(2 * Math.PI * freq * t);
    }
  }
  return buffer;
}

// Call once at app start. Safe to call again.
export function preloadSounds() {
  if (ctx) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return; // very old browser: the app still works, just silent
  ctx = new AudioCtx({ latencyHint: 'interactive' });
  for (const [name, notes] of Object.entries(SOUNDS)) buffers[name] = buildBuffer(notes);

  // Browsers keep audio paused until the first touch. Unlock it on the first tap,
  // so the very first feedback is not slower than the others.
  const unlock = () => {
    if (ctx.state === 'suspended') ctx.resume();
    window.removeEventListener('pointerdown', unlock, true);
  };
  window.addEventListener('pointerdown', unlock, true);
}

export function setSoundOn(on) {
  soundOn = on !== false;
}

// Plays a preloaded sound right now. Returns at once (does not wait for the sound to end).
export function playSound(name) {
  if (!soundOn) return;
  if (!ctx) preloadSounds();
  if (!ctx || !buffers[name]) return;
  if (ctx.state === 'suspended') ctx.resume();
  const source = ctx.createBufferSource();
  source.buffer = buffers[name];
  source.connect(ctx.destination);
  source.start();
}

// Names the home screen (M2, features/child-home/audio.js) already looks for.
export const play = playSound;
export const playTap = () => playSound('tap');

// Reads an instruction aloud with the browser's voice (no network needed).
export function speak(text) {
  if (!soundOn || !text || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = 'en-US';
  voice.rate = 0.9;
  window.speechSynthesis.speak(voice);
}
