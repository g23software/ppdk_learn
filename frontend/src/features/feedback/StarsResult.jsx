// End-of-activity screen: the stars the child just earned.
// Stars come from the SAME rule as the server (starsForScore in shared/contract.js),
// so the tablet shows them at once, without waiting for the sync.
import { useEffect } from 'react';
import { starsForScore } from '../../../../shared/contract.js';
import { playSound } from '../../services/audio-manager.js';
import { animationLevel } from './feedback.js';
import './feedback.css';

export default function StarsResult({ score, onDone, showText = true }) {
  const stars = starsForScore(score);

  useEffect(() => { playSound('star'); }, []);

  return (
    <section className={`fb-result fb-${animationLevel()}`} aria-label={`You got ${stars} stars`}>
      <div className="fb-stars">
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={n <= stars ? 'fb-star fb-star-on' : 'fb-star'}
            style={{ animationDelay: `${(n - 1) * 0.2}s` }}
            aria-hidden="true"
          >
            ★
          </span>
        ))}
      </div>
      {showText && <p className="fb-result-text">{stars === 3 ? 'Amazing!' : stars === 2 ? 'Great job!' : 'Good try!'}</p>}
      {onDone && (
        <button type="button" className="fb-big-button" onClick={onDone}>
          <span aria-hidden="true">🏠</span> Home
        </button>
      )}
    </section>
  );
}
