import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { staffLogin } from './api.js';

export default function TeacherLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await staffLogin(username.trim(), password);
      navigate('/teacher', { replace: true });
    } catch (err) {
      setError(err.status ? err.message : 'Cannot reach the server. Is the backend running?');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="teacher teacher-login">
      <form className="t-card" onSubmit={handleSubmit}>
        <p className="t-kicker">PPDK Learn</p>
        <h1>Teacher login</h1>
        <p className="t-muted">Sign in to see your class.</p>
        <label>
          Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        {error && <p className="t-error" role="alert">{error}</p>}
        <button type="submit" className="t-btn t-btn-primary" disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </main>
  );
}
