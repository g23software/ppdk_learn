// Tap-to-feedback timing (M5, evidence for the Performance quality attribute).
//
// start = the moment the child touched the screen (event.timeStamp)
// end   = the first animation frame where the feedback is drawn (requestAnimationFrame)
// Both use the same clock as performance.now(), in milliseconds.
//
// Timings are kept in localStorage so they survive a page reload while measuring.

const KEY = 'ppdk.feedbackTimings';
const LIMIT_MS = 100;

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? []; } catch { return []; }
}

let timings = load();
const listeners = new Set();

export function recordTiming(ms, kind) {
  timings.push({ ms: Math.round(ms * 10) / 10, kind, at: new Date().toISOString() });
  try { localStorage.setItem(KEY, JSON.stringify(timings)); } catch { /* storage full: keep in memory */ }
  listeners.forEach((fn) => fn(timings));
}

export const getTimings = () => timings;

export function clearTimings() {
  timings = [];
  localStorage.removeItem(KEY);
  listeners.forEach((fn) => fn(timings));
}

export function onTimingsChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// min / average / max / 95th percentile, and how many are under 100 ms.
export function stats(list = timings) {
  if (list.length === 0) return null;
  const values = list.map((t) => t.ms).sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  const p95 = values[Math.min(values.length - 1, Math.ceil(values.length * 0.95) - 1)];
  const round = (n) => Math.round(n * 10) / 10;
  return {
    count: values.length,
    min: round(values[0]),
    avg: round(sum / values.length),
    max: round(values[values.length - 1]),
    p95: round(p95),
    under100: values.filter((v) => v < LIMIT_MS).length,
  };
}

// The text for docs/evidence/performance.md, ready to paste.
export function toMarkdown(list = timings) {
  const s = stats(list);
  if (!s) return 'No timings yet.';
  const lines = [
    '| Taps | Min (ms) | Average (ms) | Max (ms) | 95th percentile (ms) | Under 100 ms |',
    '| --- | --- | --- | --- | --- | --- |',
    `| ${s.count} | ${s.min} | ${s.avg} | ${s.max} | ${s.p95} | ${s.under100} / ${s.count} |`,
    '',
    '| # | Feedback | Tap → feedback (ms) |',
    '| --- | --- | --- |',
    ...list.map((t, i) => `| ${i + 1} | ${t.kind} | ${t.ms} |`),
  ];
  return lines.join('\n');
}
