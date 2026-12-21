import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { childSession } from '../auth/authApi.js';
import Avatar from '../auth/Avatar.jsx';
import { avatarTone } from '../auth/avatarTone.js';
import ChildIcon from '../auth/ChildIcon.jsx';
import { activityPlayPath, loadHomeActivities } from './activitySource.js';
import { bindAudioManager, playActionSound, speakInstruction } from './audio.js';
import { loadAccessibilitySettings, readChildSettings } from './settings.js';
import ActivityTile from './ActivityTile.jsx';
import './child-home.css';

const INSTRUCTION = 'Tap a picture to play.';

export default function ChildHome() {
  const navigate = useNavigate();
  const session = childSession.get();
  const user = session?.user;
  const authed = Boolean(session?.token && user?.role === 'child');
  const [settingsModule, setSettingsModule] = useState(null);
  const settings = readChildSettings(user, settingsModule);
  const [screen, setScreen] = useState({ status: 'loading', activities: [], source: '' });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    document.title = 'Home · PPDK Learn';
    bindAudioManager();
    let cancelled = false;
    loadAccessibilitySettings().then((mod) => {
      if (!cancelled && mod) setSettingsModule(mod);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!authed) return undefined;
    let cancelled = false;
    loadHomeActivities()
      .then((result) => {
        if (!cancelled) setScreen({ status: 'ready', ...result });
      })
      .catch(() => {
        if (!cancelled) setScreen({ status: 'error', activities: [], source: '' });
      });
    return () => {
      cancelled = true;
    };
  }, [authed, reloadToken]);

  if (!authed) return <Navigate to="/child/login" replace />;

  const name = typeof user.name === 'string' ? user.name.trim() : '';
  const greeting = name ? `Hello, ${name}!` : 'Hello!';

  function tap(action) {
    if (settings.sound) playActionSound();
    action();
  }

  function openActivity(activity) {
    tap(() => navigate(activityPlayPath(activity.id)));
  }

  function logout() {
    tap(() => {
      childSession.clear();
      navigate('/child/login', { replace: true });
    });
  }

  return (
    <main
      className="child-home"
      data-theme={settings.theme}
      data-button-size={settings.buttonSize}
      data-animation={settings.animation}
      data-activity-source={screen.source || undefined}
    >
      <div className="home-panel">
        <header className="home-header">
          <div className={`home-avatar profile-${avatarTone(user.avatar)}`}>
            <Avatar avatar={avatarTone(user.avatar)} />
          </div>
          <h1>{greeting}</h1>
          <div className="home-instruction">
            <p id="home-instruction">{INSTRUCTION}</p>
            {settings.sound && (
              <button
                type="button"
                className="home-speaker"
                aria-label="Hear the instruction"
                onClick={() => tap(() => speakInstruction(INSTRUCTION))}
              >
                <ChildIcon name="speaker" />
              </button>
            )}
          </div>
        </header>

        {screen.status === 'loading' && (
          <p className="home-status" role="status">Loading activities…</p>
        )}

        {screen.status === 'error' && (
          <div className="home-status-block">
            <p className="home-error" role="alert">I could not load the activities.</p>
            <button
              type="button"
              className="home-wide"
              onClick={() => tap(() => {
                setScreen({ status: 'loading', activities: [], source: '' });
                setReloadToken((n) => n + 1);
              })}
            >
              <ChildIcon name="retry" />
              Try again
            </button>
          </div>
        )}

        {screen.status === 'ready' && screen.activities.length === 0 && (
          <p className="home-status" role="status">No activities yet. Ask a teacher.</p>
        )}

        {screen.status === 'ready' && screen.activities.length > 0 && (
          <ul className="activity-grid" aria-labelledby="home-instruction">
            {screen.activities.map((activity) => (
              <ActivityTile key={activity.id} activity={activity} onSelect={openActivity} />
            ))}
          </ul>
        )}

        <button type="button" className="home-wide home-leave" onClick={logout}>
          <ChildIcon name="logout" />
          Not me
        </button>
      </div>
    </main>
  );
}
