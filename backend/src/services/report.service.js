// CSV export of every attempt (#11).
import * as attempts from '../repositories/attempt.repository.js';

const HEADER = ['child', 'activity', 'score', 'stars', 'durationSeconds', 'date'];

// Quotes cells with commas/quotes/newlines. Text starting with = + - @ is
// prefixed with ' so Excel does not run it as a formula (CSV injection).
function cell(value) {
  let s = String(value ?? '');
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function attemptsCsv() {
  const rows = attempts.listAllForReport().map((a) => [
    a.child, a.activity, a.score, a.stars, (a.durationMs / 1000).toFixed(1), a.createdAt,
  ]);
  return [HEADER, ...rows].map((r) => r.map(cell).join(',')).join('\n') + '\n';
}
