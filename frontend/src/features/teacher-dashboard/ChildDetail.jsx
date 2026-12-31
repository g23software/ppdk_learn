import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getActivities, getChildren, getChildAttempts, getChildPlan, getChildSettings } from './api.js';
import { activityStats, skillStats } from './stats.js';
import { useApiErrorHandler } from './useApiErrorHandler.js';
import { Avatar, CategoryTag, SensoryBadges, Stars } from './ui.jsx';
import RewardsPanel from './RewardsPanel.jsx';
import { Icon } from './Icon.jsx';
import { formatDate, timeAgo } from './format.js';

export default function ChildDetail() {
  const { id } = useParams();
  const handleApiError = useApiErrorHandler();
  const [child, setChild] = useState(null);
  const [attempts, setAttempts] = useState(null);
  const [activities, setActivities] = useState([]);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getChildren(), getChildAttempts(id), getActivities(), getChildPlan(id)])
      .then(([list, rows, acts, childPlan]) => {
        const found = list.find((c) => String(c.id) === id);
        if (!found) return setError('Child not found.');
        setChild(found);
        setAttempts(rows);
        setActivities(acts);
        setPlan(childPlan.activities);
      })
      .catch((err) => setError(handleApiError(err)));
  }, [id, handleApiError]);

  const back = <Link className="t-back" to="/teacher"><Icon name="back" size={16} /> Dashboard</Link>;
  if (error) return <>{back}<p className="t-error" role="alert">{error}</p></>;
  if (!child) return <>{back}<p className="t-muted">Loading…</p></>;

  const avg = attempts.length ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / attempts.length) : null;

  return (
    <>
      {back}
      <header className="t-page-head">
        <div className="t-person t-person-lg">
          <Avatar child={child} size={52} />
          <div>
            <h1>{child.name}</h1>
            <p className="t-muted">Last active {timeAgo(child.lastActive)}</p>
          </div>
        </div>
        <div className="t-actions">
          <Link className="t-btn" to={`/teacher/children/${child.id}/plan`}>
            <Icon name="puzzle" size={16} /> Activities &amp; difficulty
          </Link>
          <Link className="t-btn" to={`/teacher/children/${child.id}/settings`} state={{ child }}>
            <Icon name="settings" size={16} /> Sensory settings
          </Link>
        </div>
      </header>

      <div className="t-stats t-stats-3">
        <section className="t-stat t-stat-amber"><h2 className="t-stat-label">Stars</h2><p className="t-stat-value">{child.totalStars}</p></section>
        <section className="t-stat t-stat-violet"><h2 className="t-stat-label">Attempts</h2><p className="t-stat-value">{child.attemptCount}</p></section>
        <section className="t-stat t-stat-green">
          <h2 className="t-stat-label">Average score</h2>
          <p className="t-stat-value">{avg ?? '–'}{avg !== null && <span className="t-stat-unit">%</span>}</p>
        </section>
      </div>

      <div className="t-grid t-grid-even">
        <div className="t-stack">
          <section className="t-panel">
            <div className="t-panel-head">
              <h2>Sensory profile</h2>
              <Link className="t-link-sm" to={`/teacher/children/${child.id}/settings`} state={{ child }}>Change</Link>
            </div>
            <SensoryBadges settings={getChildSettings(child)} />
            <p className="t-muted t-small">Applied on the child's tablet at the next login.</p>
          </section>

          <RewardsPanel child={child} onTotal={(totalStars) => setChild((c) => ({ ...c, totalStars }))} />

          <section className="t-panel">
            <div className="t-panel-head"><h2>By activity</h2></div>
            <table className="t-table t-table-compact">
              <thead><tr><th>Activity</th><th className="t-num">Tries</th><th className="t-num">Avg score</th><th className="t-num">Stars</th></tr></thead>
              <tbody>
                {activityStats(activities, attempts).map((a) => (
                  <tr key={a.id}>
                    <td><span className="t-person">{a.title} <CategoryTag category={a.category} /></span></td>
                    <td className="t-num">{a.count}</td>
                    <td className="t-num">{a.avgScore !== null ? `${a.avgScore}%` : '–'}</td>
                    <td className="t-num">{a.stars}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        <div className="t-stack">
          <section className="t-panel">
            <div className="t-panel-head">
              <h2>Activities &amp; difficulty</h2>
              <Link className="t-link-sm" to={`/teacher/children/${child.id}/plan`}>Change</Link>
            </div>
            <ul className="t-plan-summary">
              {plan.map((p) => (
                <li key={p.id} className={p.enabled && p.assigned ? '' : 't-plan-off'}>
                  <span>{p.title}</span>
                  <span className={`t-chip ${p.enabled && p.assigned ? 't-chip-ok' : 't-chip-never'}`}>
                    {!p.enabled ? 'Switched off' : p.assigned ? p.difficulty[0].toUpperCase() + p.difficulty.slice(1) : 'Not assigned'}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="t-panel">
            <div className="t-panel-head"><h2>By skill</h2><span className="t-muted t-small">Lowest first</span></div>
            {attempts.length === 0 ? <p className="t-empty">No attempts yet.</p> : (
              <ul className="t-activity-list">
                {skillStats(activities, attempts).map((s) => (
                  <li key={s.category}>
                    <div className="t-activity-row">
                      <CategoryTag category={s.category} />
                      <span className="t-num">{s.avgScore}%</span>
                    </div>
                    <div className={`t-meter t-cat-${s.category}`} role="meter" aria-valuemin={0} aria-valuemax={100}
                      aria-valuenow={s.avgScore} aria-label={`${s.category} average score`}>
                      <span style={{ width: `${s.avgScore}%` }} />
                    </div>
                    <span className="t-muted t-small">{s.count} {s.count === 1 ? 'try' : 'tries'} · {s.stars} stars</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <section className="t-panel">
        <div className="t-panel-head"><h2>Attempts</h2><span className="t-muted t-small">Newest first</span></div>
        {attempts.length === 0 ? (
          <p className="t-empty">No attempts yet.</p>
        ) : (
          <table className="t-table">
            <thead>
              <tr><th>Activity</th><th className="t-num">Score</th><th>Stars</th><th className="t-num">Time</th><th>Date</th></tr>
            </thead>
            <tbody>
              {attempts.map((a) => (
                <tr key={a.id}>
                  <td>{a.activityTitle}</td>
                  <td className="t-num">{a.score}%</td>
                  <td><Stars count={a.stars} /></td>
                  <td className="t-num">{(a.durationMs / 1000).toFixed(1)} s</td>
                  <td>{formatDate(a.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
