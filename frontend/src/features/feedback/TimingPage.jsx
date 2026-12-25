// Hidden debug page for the Performance evidence: /debug/timing
// Tap the answers 50+ times; every tap is measured by FeedbackLayer.
// The table can be copied straight into docs/evidence/performance.md.
import { useEffect, useState } from 'react';
import { giveFeedback } from './feedback.js';
import { clearTimings, getTimings, onTimingsChange, stats, toMarkdown } from '../../services/feedback-timing.js';
import StarsResult from './StarsResult.jsx';
import './feedback.css';

// A small "count the apples" style question, only to have something real to tap.
function newQuestion() {
  const answer = 1 + Math.floor(Math.random() * 5);
  const choices = new Set([answer]);
  while (choices.size < 3) choices.add(1 + Math.floor(Math.random() * 5));
  return { answer, choices: [...choices].sort(() => Math.random() - 0.5) };
}

export default function TimingPage() {
  const [timings, setTimings] = useState(getTimings());
  const [question, setQuestion] = useState(newQuestion);
  const [showStars, setShowStars] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => onTimingsChange((list) => setTimings([...list])), []);

  function answer(choice, event) {
    const correct = choice === question.answer;
    giveFeedback(correct, event); // feedback FIRST, in the tap handler
    if (correct) setTimeout(() => setQuestion(newQuestion()), 400);
  }

  async function copy() {
    await navigator.clipboard.writeText(toMarkdown(timings));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const s = stats(timings);

  return (
    <main className="fb-page fb-timing">
      <h1 className="fb-title">Feedback timing test</h1>
      <p>Tap the number of apples. Target: feedback in under 100 ms.</p>

      <p className="fb-apples" aria-label={`${question.answer} apples`}>{'🍎'.repeat(question.answer)}</p>
      <div className="fb-choices">
        {question.choices.map((c) => (
          <button key={c} type="button" className="fb-big-button" onClick={(e) => answer(c, e)}>{c}</button>
        ))}
      </div>

      {s && (
        <table className="fb-table">
          <thead>
            <tr><th>Taps</th><th>Min</th><th>Average</th><th>Max</th><th>95th %</th><th>Under 100 ms</th></tr>
          </thead>
          <tbody>
            <tr className={s.max < 100 ? 'fb-pass' : 'fb-fail'}>
              <td>{s.count}</td><td>{s.min} ms</td><td>{s.avg} ms</td><td>{s.max} ms</td><td>{s.p95} ms</td>
              <td>{s.under100} / {s.count}</td>
            </tr>
          </tbody>
        </table>
      )}

      <div className="fb-tools">
        <button type="button" onClick={copy} disabled={!s}>{copied ? 'Copied ✓' : 'Copy table (Markdown)'}</button>
        <button type="button" onClick={clearTimings} disabled={!s}>Reset</button>
        <button type="button" onClick={() => setShowStars((v) => !v)}>Show stars screen</button>
      </div>

      {showStars && <StarsResult score={85} onDone={() => setShowStars(false)} />}

      {timings.length > 0 && (
        <ol className="fb-list">
          {timings.slice(-10).map((t, i) => (
            <li key={`${t.at}-${i}`}>{t.kind}: {t.ms} ms</li>
          ))}
        </ol>
      )}
    </main>
  );
}
