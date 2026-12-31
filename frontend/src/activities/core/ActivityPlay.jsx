import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { starsForScore, DIFFICULTY_RULES, DEFAULT_DIFFICULTY } from '../../../../shared/contract.js';
import { childSession } from '../../features/auth/authApi.js';
import { readChildSettings } from '../../features/child-home/settings.js';
import { saveAttempt } from '../../services/attempts.js';
import { getActivity } from './registry.js';
import { shuffled } from './shuffle.js';
import { PlayContext } from './playContext.js';
import { fetchChildActivities } from '../../services/child-activities.js';
import StarsResult from '../../features/feedback/StarsResult.jsx';
import './activities.css';

const NEXT_DELAY = 2200;
const HOME = '/child/activities';

function speak(text) {
  if (!text || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = 'en-US';
  voice.rate = 0.92;
  window.speechSynthesis.speak(voice);
}

// plan: this child's { difficulty, audioUrl } from the server, or {} when offline with no cache.
function Game({ activity, settings, plan, onReplay }) {
  const rules = DIFFICULTY_RULES[plan.difficulty] ?? DIFFICULTY_RULES[DEFAULT_DIFFICULTY];
  const rounds = Math.min(rules.rounds, activity.questionCount);
  const [order] = useState(() => shuffled(Array.from({ length: activity.questionCount }, (_, i) => i)).slice(0, rounds));
  const [round, setRound] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);
  const stage = useRef(null);
  const timer = useRef(null);
  const startedAt = useRef(0);
  const Activity = activity.Component;
  const score = Math.max(0, 100 - mistakes * 20);
  const stars = starsForScore(score);

  // When the last round ends, record one attempt (shared/API.md section 1).
  useEffect(() => {
    if (!done) return;
    saveAttempt({
      id: uuidv4(),
      activityId: activity.id,
      score,
      stars,
      durationMs: Math.round(Date.now() - startedAt.current),
      createdAt: new Date().toISOString(),
    });
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    startedAt.current = Date.now();
    return () => {
      window.clearTimeout(timer.current);
      window.speechSynthesis?.cancel();
    };
  }, []);

  const say = (text) => { if (settings.sound) speak(text); };

  // F8: the instruction clip the admin uploaded plays once when the activity opens.
  useEffect(() => {
    if (!plan.audioUrl || !settings.sound) return undefined;
    const clip = new Audio(plan.audioUrl);
    clip.play().catch(() => {});
    return () => clip.pause();
  }, [plan.audioUrl, settings.sound]);
  const hear = () => say(stage.current.querySelector('h1').dataset.say);

  function advance() {
    setMessage('');
    if (round + 1 === rounds) setDone(true);
    else setRound(round + 1);
  }

  function answer(isCorrect, praise = 'Yes!', spokenLabel) {
    if (!isCorrect) {
      setMistakes((count) => count + 1);
      setMessage('Try again');
      say(spokenLabel ? `${spokenLabel}. Try again.` : 'Try again');
      return;
    }
    setMessage(praise);
    say(spokenLabel ? `${spokenLabel}. ${praise}` : praise);
    navigator.vibrate?.(18);
    timer.current = window.setTimeout(() => {
      advance();
    }, NEXT_DELAY);
  }

  return (
    <main className={`activity-page ${activity.category} size-${settings.buttonSize} motion-${settings.animation} theme-${settings.theme}`}>
      <header className="activity-top">
        <Link className="pill" to={HOME}>🏠 Home</Link>
        <div className="dots" role="img" aria-label={`${done ? rounds : round} of ${rounds} done`}>
          {Array.from({ length: rounds }, (_, i) => <span key={i} className={done || i < round ? 'full' : ''} />)}
        </div>
        {!done && settings.sound ? <button type="button" className="pill" onClick={hear}>🔊 Hear it</button> : <span />}
      </header>
      {done ? (
        <section className="stage" aria-live="polite">
          <h1>Well done!</h1>
          <StarsResult score={score} showText={false} />
          <div className="done-actions">
            <button type="button" className="pill" onClick={onReplay}>Play again</button>
            <Link className="pill primary" to={HOME}>Choose a game</Link>
          </div>
        </section>
      ) : (
        <section className="stage" ref={stage}>
          <PlayContext.Provider value={{ say, maxChoices: rules.choices }}>
            <Activity key={round} questionIndex={order[round]} onAnswer={answer} say={say} />
          </PlayContext.Provider>
          <p className="feedback" role="status">{message}</p>
        </section>
      )}
    </main>
  );
}

export default function ActivityPlay() {
  const { activityId } = useParams();
  const [plays, setPlays] = useState(0);
  // undefined = still asking the server; null = no answer (offline): play with the defaults.
  const [serverList, setServerList] = useState(undefined);
  const session = childSession.get();
  const loggedIn = Boolean(session?.token) && session.user?.role === 'child';

  useEffect(() => {
    if (!loggedIn) return undefined;
    let cancelled = false;
    fetchChildActivities().then((list) => { if (!cancelled) setServerList(list); });
    return () => { cancelled = true; };
  }, [loggedIn]);

  if (!loggedIn) return <Navigate to="/child/login" replace />;
  const settings = readChildSettings(session.user);
  const activity = getActivity(activityId);
  if (!activity) return <main className="activity-page"><h1>Activity not found</h1><Link className="pill" to={HOME}>Home</Link></main>;
  if (serverList === undefined) return <main className="activity-page" aria-busy="true" />;
  const fromServer = serverList?.find((a) => a.id === activityId);
  // The teacher took this activity away, or the admin switched it off.
  if (serverList && !fromServer) return <Navigate to={HOME} replace />;
  const plan = { difficulty: fromServer?.difficulty, audioUrl: fromServer?.audioUrl };
  return <Game key={`${activityId}-${plays}`} activity={activity} settings={settings} plan={plan} onReplay={() => setPlays(plays + 1)} />;
}
