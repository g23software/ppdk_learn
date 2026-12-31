import { useCallback, useEffect, useState } from 'react';
import { useApiErrorHandler } from '../teacher-dashboard/useApiErrorHandler.js';
import { formatDate } from '../teacher-dashboard/format.js';
import { getAudit, getOptions } from './adminApi.js';
import './admin.css';

const EVENT_LABELS = {
  'login.success': 'Login',
  'login.failed': 'Login failed',
  'access.denied': 'Access denied',
  'settings.updated': 'Settings changed',
  'report.exported': 'Report exported',
  'admin.user.created': 'User created',
  'admin.user.updated': 'User changed',
  'activity.updated': 'Activity changed',
  'media.updated': 'Picture/audio changed',
  'plan.updated': 'Activity plan changed',
  'reward.given': 'Bonus stars given',
  'admin.activity.updated': 'Activity changed',
};
const WARN = new Set(['login.failed', 'access.denied']);

// Security-relevant events, newest first (AD5: refused requests are audited).
export default function AdminAudit() {
  const handleApiError = useApiErrorHandler();
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState('');
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { getOptions().then((o) => setEvents(o.events)).catch(() => {}); }, []);
  const load = useCallback(() => {
    getAudit(filter).then((list) => { setRows(list); setError(''); }).catch((err) => setError(handleApiError(err)));
  }, [filter, handleApiError]);
  useEffect(load, [load]);

  return (
    <>
      <header className="t-page-head">
        <div>
          <h1>Audit log</h1>
          <p className="t-muted">Logins, refused requests and changes. Newest first.</p>
        </div>
        <div className="t-head-actions">
          <label className="t-select">
            <span className="sr-only">Show events</span>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">All events</option>
              {events.map((ev) => <option key={ev} value={ev}>{EVENT_LABELS[ev] ?? ev}</option>)}
            </select>
          </label>
          <button type="button" className="t-btn" onClick={load}>Refresh</button>
        </div>
      </header>

      {error && <p className="t-error" role="alert">{error}</p>}
      {!rows && !error && <p className="t-muted">Loading…</p>}

      {rows && (
        <section className="t-panel">
          {rows.length === 0 ? <p className="t-empty">No events yet.</p> : (
            <table className="t-table">
              <thead><tr><th>When</th><th>Who</th><th>Event</th><th>Detail</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="a-nowrap">{formatDate(r.at)}</td>
                    <td>{r.userName ? <>{r.userName} <span className="t-muted t-small">({r.role})</span></> : <span className="t-muted">not logged in</span>}</td>
                    <td><span className={`t-chip ${WARN.has(r.event) ? 't-chip-low' : 't-chip-ok'}`}>{EVENT_LABELS[r.event] ?? r.event}</span></td>
                    <td className="a-detail">{r.detail}</td>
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
