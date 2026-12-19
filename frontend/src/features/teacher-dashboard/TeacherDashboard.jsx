import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getChildren, getChildAttempts, downloadAttemptsCsv, usingMock } from './api.js';
import { useApiErrorHandler } from './useApiErrorHandler.js';

const formatDate = (iso) => (iso ? new Date(iso).toLocaleString() : 'Never');
const formatSeconds = (ms) => `${(ms / 1000).toFixed(1)} s`;
const starText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

export default function TeacherDashboard() {
  const handleApiError = useApiErrorHandler();
  const [children, setChildren] = useState(null);
  const [selected, setSelected] = useState(null);
  const [attempts, setAttempts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getChildren()
      .then(setChildren)
      .catch((err) => setError(handleApiError(err)));
  }, [handleApiError]);

  useEffect(() => {
    if (!selected) return;
    getChildAttempts(selected.id)
      .then(setAttempts)
      .catch((err) => setError(handleApiError(err)));
  }, [selected, handleApiError]);

  async function handleExport() {
    try {
      await downloadAttemptsCsv();
    } catch (err) {
      setError(handleApiError(err));
    }
  }

  return (
    <>
      <div className="t-toolbar">
        <h1>Children</h1>
        <button type="button" className="t-btn" onClick={handleExport}>Export CSV</button>
      </div>

      {usingMock && <p className="t-banner">Demo data: some teacher endpoints are not on the server yet.</p>}
      {error && <p className="t-error" role="alert">{error}</p>}
      {!children && !error && <p>Loading…</p>}

      {children && (
        <table className="t-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Total stars</th>
              <th>Attempts</th>
              <th>Last active</th>
              <th><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {children.map((child) => (
              <tr key={child.id} className={selected?.id === child.id ? 'is-selected' : undefined}>
                <td>{child.name}</td>
                <td>{child.totalStars}</td>
                <td>{child.attemptCount}</td>
                <td>{formatDate(child.lastActive)}</td>
                <td>
                  <div className="t-actions">
                    <button type="button" className="t-btn" onClick={() => { setAttempts(null); setSelected(child); }}>Attempts</button>
                    <Link className="t-btn" to={`/teacher/children/${child.id}/settings`} state={{ child }}>Settings</Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selected && (
        <section className="t-card t-attempts" aria-live="polite">
          <h2>{selected.name}'s attempts</h2>
          {!attempts && <p>Loading…</p>}
          {attempts?.length === 0 && <p>No attempts yet.</p>}
          {attempts?.length > 0 && (
            <table className="t-table">
              <thead>
                <tr><th>Activity</th><th>Score</th><th>Stars</th><th>Time</th><th>Date</th></tr>
              </thead>
              <tbody>
                {attempts.map((a) => (
                  <tr key={a.id}>
                    <td>{a.activityTitle}</td>
                    <td>{a.score}%</td>
                    <td aria-label={`${a.stars} of 3 stars`}>{starText(a.stars)}</td>
                    <td>{formatSeconds(a.durationMs)}</td>
                    <td>{formatDate(a.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}
    </>
  );
}
