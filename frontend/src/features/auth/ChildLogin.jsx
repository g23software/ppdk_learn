import { useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { DEFAULT_SETTINGS } from '../../../../shared/contract.js';
import { childSession, fetchChildProfiles, loginChild } from './authApi.js';
import Avatar from './Avatar.jsx';
import ChildIcon from './ChildIcon.jsx';
import PinPad, { PIN_LENGTH } from './PinPad.jsx';
import ProfilePicker from './ProfilePicker.jsx';
import { avatarTone } from './avatarTone.js';
import { playTap, speak } from './sounds.js';
import './auth.css';

function friendlyLoginError(err) {
  if (!err?.status) return 'I cannot reach the server. Ask a teacher for help.';
  if (err.status === 401) return 'That is not the right PIN. Try again.';
  if (err.status === 400) return 'Choose your picture, then enter your PIN.';
  return 'Something went wrong. Ask a teacher for help.';
}

function friendlyLoadError(err) {
  if (!err?.status) return 'I cannot reach the server. Ask a teacher for help.';
  return 'I could not load the pictures. Try again.';
}

export default function ChildLogin() {
  const [session, setSession] = useState(() => childSession.get());
  const [profiles, setProfiles] = useState([]);
  const [loadState, setLoadState] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [reloadToken, setReloadToken] = useState(0);
  const [selected, setSelected] = useState(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const headingRef = useRef(null);

  const settings = { ...DEFAULT_SETTINGS, ...(session?.user?.settings ?? {}) };
  const soundOn = settings.sound !== false;
  const step = session?.user ? 'done' : selected ? 'pin' : 'pick';

  useEffect(() => {
    document.title = 'Child login · PPDK Learn';
  }, []);

  useEffect(() => {
    if (session?.user) return undefined;
    let cancelled = false;
    fetchChildProfiles()
      .then((list) => {
        if (cancelled) return;
        setProfiles(list);
        setLoadState('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadState('error');
        setLoadError(friendlyLoadError(err));
      });
    return () => {
      cancelled = true;
    };
  }, [session, reloadToken]);

  useEffect(() => {
    headingRef.current?.focus();
  }, [step, selected?.id]);

  const instruction = step === 'pin'
    ? 'Tap your four secret numbers.'
    : step === 'done'
      ? 'You are logged in.'
      : 'Tap your picture.';
  const title = step === 'pin'
    ? selected.name
    : step === 'done'
      ? `Hello, ${session.user.name}`
      : 'Who is here?';

  function tap(action) {
    if (soundOn) playTap();
    action();
  }

  function chooseProfile(profile) {
    tap(() => {
      setSelected(profile);
      setPin('');
      setError('');
    });
  }

  function addDigit(digit) {
    if (busyRef.current || pin.length >= PIN_LENGTH || !/^[0-9]$/.test(digit)) return;
    tap(() => {
      setPin((current) => (current.length >= PIN_LENGTH ? current : current + digit));
      setError('');
    });
  }

  function deleteDigit() {
    if (busyRef.current || pin.length === 0) return;
    tap(() => {
      setPin((current) => current.slice(0, -1));
      setError('');
    });
  }

  function clearPin() {
    if (busyRef.current || pin.length === 0) return;
    tap(() => {
      setPin('');
      setError('');
    });
  }

  function backToPictures() {
    if (busyRef.current) return;
    tap(() => {
      setSelected(null);
      setPin('');
      setError('');
    });
  }

  async function submitPin() {
    if (busyRef.current || !selected) return;
    if (pin.length !== PIN_LENGTH) {
      setError('Enter all 4 numbers.');
      return;
    }
    if (soundOn) playTap();
    busyRef.current = true;
    setBusy(true);
    setError('');
    try {
      const data = await loginChild(selected.id, pin);
      setPin('');
      setSession(data);
    } catch (err) {
      setPin('');
      setError(friendlyLoginError(err));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function logout() {
    tap(() => {
      childSession.clear();
      setSession(null);
      setSelected(null);
      setPin('');
      setError('');
    });
  }

  // The fourth number logs in by itself. The short pause lets the child see it fill.
  useEffect(() => {
    if (step !== 'pin' || pin.length !== PIN_LENGTH) return undefined;
    const timer = setTimeout(submitPin, 300);
    return () => clearTimeout(timer);
  }, [pin]);

  const message = step === 'pin' && busy ? 'Checking…' : step === 'pin' && error ? error : instruction;

  useEffect(() => {
    if (step !== 'pin') return undefined;
    function onKey(event) {
      if (event.key >= '0' && event.key <= '9') {
        event.preventDefault();
        addDigit(event.key);
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        deleteDigit();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        submitPin();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        backToPictures();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // A logged-in child goes straight to the activities.
  if (session?.token && session.user?.role === 'child') {
    return <Navigate to="/child/activities" replace />;
  }

  return (
    <main
      className="child-auth"
      data-theme={settings.theme}
      data-button-size={settings.buttonSize}
      data-animation={settings.animation}
      data-step={step}
    >
      <div className="child-panel">
        <header className="child-header">
          {step === 'pick' && <p className="child-kicker">PPDK Learn</p>}
          {step !== 'pick' && (
            <div className={`child-chip profile-${avatarTone(step === 'done' ? session.user.avatar : selected.avatar)}`}>
              <Avatar avatar={avatarTone(step === 'done' ? session.user.avatar : selected.avatar)} />
            </div>
          )}
          <h1 ref={headingRef} tabIndex={-1}>{title}</h1>
          <div className="child-instruction">
            {step === 'pin' && error && !busy ? (
              <p key="error" id="child-instruction" className="child-error" role="alert">{message}</p>
            ) : (
              <p key="text" id="child-instruction" role="status">{message}</p>
            )}
            <button
              type="button"
              className="child-speaker"
              aria-label="Hear the instruction"
              onClick={() => {
                if (soundOn) playTap();
                speak(message);
              }}
            >
              <ChildIcon name="speaker" />
            </button>
          </div>
        </header>

        {step === 'pick' && loadState === 'loading' && (
          <p className="child-status" role="status">Loading pictures…</p>
        )}

        {step === 'pick' && loadState === 'error' && (
          <div className="child-status-block">
            <p className="child-error" role="alert">{loadError}</p>
            <button
              type="button"
              className="child-wide"
              onClick={() => tap(() => {
                setLoadState('loading');
                setLoadError('');
                setReloadToken((n) => n + 1);
              })}
            >
              <ChildIcon name="retry" />
              Try again
            </button>
          </div>
        )}

        {step === 'pick' && loadState === 'ready' && profiles.length === 0 && (
          <p className="child-status" role="status">No pictures yet. Ask a teacher.</p>
        )}

        {step === 'pick' && loadState === 'ready' && profiles.length > 0 && (
          <ProfilePicker profiles={profiles} onSelect={chooseProfile} disabled={busy} />
        )}

        {step === 'pin' && (
          <section aria-labelledby="child-instruction">
            <PinPad
              filled={pin.length}
              onDigit={addDigit}
              onDelete={deleteDigit}
              onClear={clearPin}
              disabled={busy}
            />
            <button type="button" className="child-wide child-back" onClick={backToPictures} disabled={busy} aria-label="Back to pictures">
              <ChildIcon name="back" />
            </button>
          </section>
        )}

        {step === 'done' && (
          <button type="button" className="child-wide" onClick={logout}>
            <ChildIcon name="logout" />
            Not me
          </button>
        )}
      </div>
    </main>
  );
}