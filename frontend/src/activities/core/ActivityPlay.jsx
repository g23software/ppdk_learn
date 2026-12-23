import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DEFAULT_SETTINGS, starsForScore } from '../../../../shared/contract.js';
import { getActivity } from './registry.js';
import { shuffled } from './shuffle.js';
import './activities.css';

const ROUNDS = 5;
const NEXT_DELAY = 2200;

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(text);
  voice.rate = 0.8;
  window.speechSynthesis.speak(voice);
}

function Game({ activity, settings, onReplay }) {
  const [order] = useState(() => shuffled(Array.from({ length: activity.questionCount }, (_, i) => i)).slice(0, ROUNDS));
  const [round, setRound] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);
  const stage = useRef(null);
  const timer = useRef(null);
  const Activity = activity.Component;
  const stars = starsForScore(Math.max(0, 100 - mistakes * 20));

  useEffect(() => () => {
    window.clearTimeout(timer.current);
    window.speechSynthesis?.cancel();
  }, []);

  const say = (text) => { if (settings.sound) speak(text); };
  const hear = () => say(stage.current.querySelector('h1').dataset.say);

  function answer(isCorrect, praise = 'Yes!') {
    if (!isCorrect) {
      setMistakes((count) => count + 1);
      setMessage('Try again');
      say('Try again');
      return;
    }
    setMessage(praise);
    say(praise);
    navigator.vibrate?.(18);
    timer.current = window.setTimeout(() => {
      setMessage('');
      if (round + 1 === ROUNDS) setDone(true);
      else setRound(round + 1);
    }, NEXT_DELAY);
  }

  return (
    <main className={`activity-page ${activity.category} size-${settings.buttonSize} motion-${settings.animation}`}>
      <header className="activity-top">
        <Link className="pill" to="/">🏠 Home</Link>
        <div className="dots" role="img" aria-label={`${done ? ROUNDS : round} of ${ROUNDS} done`}>
          {Array.from({ length: ROUNDS }, (_, i) => <span key={i} className={done || i < round ? 'full' : ''} />)}
        </div>
        {!done && settings.sound ? <button type="button" className="pill" onClick={hear}>🔊 Hear it</button> : <span />}
      </header>
      {done ? (
        <section className="stage" aria-live="polite">
          <h1>Well done!</h1>
          <p className="stars" role="img" aria-label={`${stars} stars`}>{'⭐'.repeat(stars)}</p>
          <div className="done-actions">
            <button type="button" className="pill" onClick={onReplay}>Play again</button>
            <Link className="pill primary" to="/">Choose a game</Link>
          </div>
        </section>
      ) : (
        <section className="stage" ref={stage}>
          <Activity key={round} questionIndex={order[round]} onAnswer={answer} say={say} />
          <p className="feedback" role="status">{message}</p>
        </section>
      )}
    </main>
  );
}

// TODO: pass the logged-in child's settings here once child login exists.
export default function ActivityPlay({ settings = DEFAULT_SETTINGS }) {
  const { activityId } = useParams();
  const [plays, setPlays] = useState(0);
  const activity = getActivity(activityId);
  if (!activity) return <main className="activity-page"><h1>Activity not found</h1><Link className="pill" to="/">Home</Link></main>;
  return <Game key={`${activityId}-${plays}`} activity={activity} settings={settings} onReplay={() => setPlays(plays + 1)} />;
}
