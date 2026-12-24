// Shows the visual feedback above every screen. Mounted ONCE in App.jsx.
// It also measures tap → feedback time for the Performance evidence.
// The activity screen already writes "Try again" / the praise in words,
// so this layer only shows a big icon that pops (no second text).
import { useEffect, useState } from 'react';
import { animationLevel, subscribeFeedback } from './feedback.js';
import { recordTiming } from '../../services/feedback-timing.js';
import './feedback.css';

const SHOW_MS = { full: 900, reduced: 700, none: 700 };

export default function FeedbackLayer() {
  const [current, setCurrent] = useState(null);

  useEffect(() => subscribeFeedback(setCurrent), []);

  useEffect(() => {
    if (!current) return undefined;
    // The next animation frame is the one where the feedback is drawn:
    // that is the moment we call "feedback started".
    const frame = requestAnimationFrame(() => recordTiming(performance.now() - current.tapTime, current.kind));
    const hide = setTimeout(() => setCurrent(null), SHOW_MS[animationLevel()]);
    return () => { cancelAnimationFrame(frame); clearTimeout(hide); };
  }, [current]);

  if (!current) return null;
  const correct = current.kind === 'correct';

  return (
    <div className={`fb-layer fb-${animationLevel()}`} aria-hidden="true">
      <div key={current.id} className={`fb-bubble ${correct ? 'fb-correct' : 'fb-try'}`}>
        <span className="fb-icon">{correct ? '⭐' : '🤔'}</span>
      </div>
    </div>
  );
}
