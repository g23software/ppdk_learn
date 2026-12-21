import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './home.css';

const HOLD_MS = 2000;

// Teachers press and hold, so a child's quick tap does nothing.
function TeacherHoldButton() {
  const navigate = useNavigate();
  const [holding, setHolding] = useState(false);
  const timer = useRef(null);

  function stop() {
    clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  }

  function start() {
    if (timer.current) return;
    setHolding(true);
    timer.current = setTimeout(() => navigate('/teacher'), HOLD_MS);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  const isKey = (event) => event.key === 'Enter' || event.key === ' ';

  return (
    <button
      type="button"
      className={holding ? 'start-teacher holding' : 'start-teacher'}
      onPointerDown={(e) => e.button === 0 && start()}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => { if (isKey(e)) { e.preventDefault(); start(); } }}
      onKeyUp={(e) => isKey(e) && stop()}
      onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
    >
      Teacher: hold for 2 seconds
    </button>
  );
}

export default function Home() {
  useEffect(() => {
    document.title = 'PPDK Learn';
  }, []);

  return (
    <main className="start">
      <TeacherHoldButton />
      <h1>PPDK Learn</h1>
      <Link to="/child/login" className="start-play">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" /></svg>
        <span>Play</span>
      </Link>
    </main>
  );
}