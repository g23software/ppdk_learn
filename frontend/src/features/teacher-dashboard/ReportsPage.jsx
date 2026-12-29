import { useMemo, useState } from 'react';
import { downloadAttemptsCsv, usingMock } from './api.js';
import { badgesFor, buildOverview, skillStats } from './stats.js';
import { useClassData } from './useClassData.js';
import { useApiErrorHandler } from './useApiErrorHandler.js';
import { Avatar, CategoryTag } from './ui.jsx';
import { Icon } from './Icon.jsx';
import { formatDate, timeAgo } from './format.js';

const PERIODS = [
  { days: 7, label: 'Weekly (last 7 days)' },
  { days: 30, label: 'Monthly (last 30 days)' },
];

// F6: a short weekly or monthly progress report. "Print / Save PDF" uses the
// browser's print dialog (print styles hide the sidebar); CSV is endpoint #11.
export default function ReportsPage() {
  const { children, activities, loadedAt, error } = useClassData();
  const handleApiError = useApiErrorHandler();
  const [days, setDays] = useState(7);
  const [csvError, setCsvError] = useState('');

  const report = useMemo(() => {
    if (!children) return null;
    const overview = buildOverview(children, activities, days, loadedAt);
    return { ...overview, skills: skillStats(activities, overview.rows.flatMap((r) => r.ranged)) };
  }, [children, activities, days, loadedAt]);

  async function handleCsv() {
    setCsvError('');
    try { await downloadAttemptsCsv(); } catch (err) { setCsvError(handleApiError(err)); }
  }

  const period = PERIODS.find((p) => p.days === days);
  const from = loadedAt ? new Date(loadedAt - days * 86400000) : null;

  return (
    <>
      <header className="t-page-head">
        <div>
          <h1>Progress report</h1>
          <p className="t-muted">
            {period.label}{from && <>: {formatDate(from.toISOString())} to {formatDate(new Date(loadedAt).toISOString())}</>}
          </p>
        </div>
        <div className="t-head-actions t-no-print">
          <label className="t-select">
            <span className="sr-only">Report period</span>
            <Icon name="calendar" size={16} />
            <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
              {PERIODS.map((p) => <option key={p.days} value={p.days}>{p.label}</option>)}
            </select>
          </label>
          <button type="button" className="t-btn" onClick={handleCsv}><Icon name="download" size={16} /> CSV</button>
          <button type="button" className="t-btn t-btn-primary" onClick={() => window.print()}>Print / Save PDF</button>
        </div>
      </header>

      {usingMock && <p className="t-banner"><Icon name="alert" size={16} /> Demo data: the teacher endpoints are not on the server yet.</p>}
      {(error || csvError) && <p className="t-error" role="alert">{error || csvError}</p>}
      {!report && !error && <p className="t-muted">Loading…</p>}

      {report && (
        <>
          <div className="t-stats">
            <section className="t-stat t-stat-violet"><h2 className="t-stat-label">Attempts</h2><p className="t-stat-value">{report.totalAttempts}</p></section>
            <section className="t-stat t-stat-amber"><h2 className="t-stat-label">Stars earned</h2><p className="t-stat-value">{report.totalStars}</p></section>
            <section className="t-stat t-stat-green">
              <h2 className="t-stat-label">Average score</h2>
              <p className="t-stat-value">{report.avgScore ?? '–'}{report.avgScore !== null && <span className="t-stat-unit">%</span>}</p>
            </section>
            <section className="t-stat t-stat-red"><h2 className="t-stat-label">Need attention</h2><p className="t-stat-value">{report.needAttention.length}</p></section>
          </div>

          <section className="t-panel">
            <div className="t-panel-head"><h2>Children</h2></div>
            <table className="t-table">
              <thead>
                <tr><th>Child</th><th className="t-num">Attempts</th><th className="t-num">Avg score</th><th className="t-num">Stars</th><th>Badges (all time)</th><th>Last active</th><th>Note</th></tr>
              </thead>
              <tbody>
                {report.rows.map((r) => (
                  <tr key={r.id}>
                    <td><span className="t-person"><Avatar child={r} size={28} /> {r.name}</span></td>
                    <td className="t-num">{r.ranged.length}</td>
                    <td className="t-num">{r.avgScore !== null ? `${r.avgScore}%` : '–'}</td>
                    <td className="t-num">{r.rangeStars}</td>
                    <td>{badgesFor(r).map((b) => <span key={b.id} title={b.label} aria-label={b.label}>{b.icon} </span>)}{badgesFor(r).length === 0 && '–'}</td>
                    <td>{timeAgo(r.lastActive)}</td>
                    <td>{r.reason ? <span className={`t-chip t-chip-${r.reason.kind}`}>{r.reason.text}</span> : <span className="t-muted">On track</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <div className="t-grid t-grid-even">
            <section className="t-panel">
              <div className="t-panel-head"><h2>By skill</h2></div>
              {report.skills.length === 0 ? <p className="t-empty">No attempts in this period.</p> : (
                <table className="t-table t-table-compact">
                  <thead><tr><th>Skill</th><th className="t-num">Attempts</th><th className="t-num">Avg score</th><th className="t-num">Stars</th></tr></thead>
                  <tbody>
                    {report.skills.map((s) => (
                      <tr key={s.category}>
                        <td><CategoryTag category={s.category} /></td>
                        <td className="t-num">{s.count}</td>
                        <td className="t-num">{s.avgScore}%</td>
                        <td className="t-num">{s.stars}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
            <section className="t-panel">
              <div className="t-panel-head"><h2>By activity</h2></div>
              {report.activities.length === 0 ? <p className="t-empty">No attempts in this period.</p> : (
                <table className="t-table t-table-compact">
                  <thead><tr><th>Activity</th><th className="t-num">Attempts</th><th className="t-num">Avg score</th></tr></thead>
                  <tbody>
                    {report.activities.map((a) => (
                      <tr key={a.id}><td>{a.title}</td><td className="t-num">{a.count}</td><td className="t-num">{a.avgScore}%</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}
