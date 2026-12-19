import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { session, usingMock } from './api.js';
import { buildOverview, INACTIVE_DAYS, LOW_SCORE } from './stats.js';
import { useClassData } from './useClassData.js';
import { Avatar } from './ui.jsx';
import { Icon } from './Icon.jsx';
import { timeAgo } from './format.js';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function StatCard({ icon, label, value, unit, note, children }) {
  return (
    <section className="t-stat">
      <h2 className="t-stat-label"><span className="t-stat-icon"><Icon name={icon} size={16} /></span>{label}</h2>
      <p className="t-stat-value">{value}{unit && <span className="t-stat-unit">{unit}</span>}</p>
      {children}
      <p className="t-muted t-small">{note}</p>
    </section>
  );
}

function Meter({ value, label }) {
  return (
    <div className="t-meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={label}>
      <span style={{ width: `${value}%` }} />
    </div>
  );
}

function AttemptsChart({ days }) {
  const max = Math.max(...days.map((d) => d.count), 1);
  const summary = days.map((d) => `${d.label}: ${d.count}`).join(', ');
  return (
    <div className="t-bars" role="img" aria-label={`Attempts per day, last 7 days. ${summary}`}>
      {days.map((d, i) => (
        <div key={i} className="t-bar-col">
          <span className="t-bar-value">{d.count || ''}</span>
          <div className="t-bar-track">
            <span
              className={`t-bar${i === days.length - 1 ? ' is-today' : ''}`}
              style={{ height: `${(d.count / max) * 100}%` }}
              title={`${d.date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}: ${d.count} attempts`}
            />
          </div>
          <span className="t-bar-label">{i === days.length - 1 ? 'Today' : d.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function TeacherDashboard() {
  const { children, error, loadedAt } = useClassData();
  const overview = useMemo(() => (children ? buildOverview(children) : null), [children]);
  const teacher = session.get()?.user;

  if (error) return <p className="t-error" role="alert">{error}</p>;
  if (!overview) return <p className="t-muted">Loading class…</p>;

  const { rows, needAttention, totalStars, totalAttempts, avgScore, activities, days, recent } = overview;
  const weekAttempts = days.reduce((s, d) => s + d.count, 0);

  return (
    <>
      <header className="t-page-head">
        <div>
          <h1>{greeting()}, {teacher?.name}</h1>
          <p className="t-muted">{rows.length} children · updated {loadedAt.toLocaleTimeString(undefined, { timeStyle: 'short' })}</p>
        </div>
      </header>

      {usingMock && (
        <p className="t-banner"><Icon name="alert" size={16} /> Demo data: the teacher endpoints are not on the server yet.</p>
      )}

      <div className="t-stats">
        <StatCard icon="alert" label="Need attention" value={needAttention.length} unit={` of ${rows.length}`}
          note={`${rows.length - needAttention.length} on track`} />
        <StatCard icon="star" label="Stars earned" value={totalStars} note={`across ${totalAttempts} attempts`} />
        <StatCard icon="target" label="Average score" value={avgScore ?? '–'} unit={avgScore !== null ? '%' : ''}
          note="all activities">
          {avgScore !== null && <Meter value={avgScore} label="Average score" />}
        </StatCard>
        <StatCard icon="activity" label="Attempts this week" value={weekAttempts} note="last 7 days" />
      </div>

      <div className="t-grid">
        <section className="t-panel">
          <div className="t-panel-head">
            <h2>Children needing attention <span className="t-count">{needAttention.length}</span></h2>
          </div>
          <p className="t-flag">
            <Icon name="check" size={16} />
            <span><strong>How we flag:</strong> never played, no activity in {INACTIVE_DAYS}+ days, or average score below {LOW_SCORE}%.</span>
          </p>
          {needAttention.length === 0 ? (
            <p className="t-empty">Everyone is on track.</p>
          ) : (
            <ul className="t-list">
              {needAttention.map((c) => (
                <li key={c.id} className="t-list-row">
                  <Avatar child={c} />
                  <div className="t-list-main">
                    <strong>{c.name}</strong>
                    <span className="t-muted t-small">
                      {c.avgScore !== null ? `${c.avgScore}% avg · ` : ''}active {timeAgo(c.lastActive)}
                    </span>
                  </div>
                  <span className={`t-chip t-chip-${c.reason.kind}`}>{c.reason.text}</span>
                  <Link className="t-btn t-btn-sm" to={`/teacher/children/${c.id}`}>
                    View <Icon name="chevron" size={14} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="t-panel">
          <div className="t-panel-head">
            <h2>Score by activity</h2>
            <span className="t-muted t-small">Lowest first</span>
          </div>
          {activities.length === 0 ? (
            <p className="t-empty">No attempts yet.</p>
          ) : (
            <ul className="t-activity-list">
              {activities.map((a) => (
                <li key={a.id}>
                  <div className="t-activity-row">
                    <span>{a.title}</span>
                    <span className="t-num">{a.avgScore}%</span>
                  </div>
                  <Meter value={a.avgScore} label={`${a.title} average score`} />
                  <span className="t-muted t-small">{a.count} {a.count === 1 ? 'try' : 'tries'}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="t-grid">
        <section className="t-panel">
          <div className="t-panel-head"><h2>All children</h2></div>
          <table className="t-table">
            <thead>
              <tr>
                <th>Name</th>
                <th className="t-num">Stars</th>
                <th className="t-num">Attempts</th>
                <th className="t-num">Avg score</th>
                <th>Last active</th>
                <th><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td><span className="t-person"><Avatar child={c} size={28} />{c.name}</span></td>
                  <td className="t-num">{c.totalStars}</td>
                  <td className="t-num">{c.attemptCount}</td>
                  <td className="t-num">{c.avgScore !== null ? `${c.avgScore}%` : '–'}</td>
                  <td>{timeAgo(c.lastActive)}</td>
                  <td>
                    <div className="t-actions">
                      <Link className="t-btn t-btn-sm" to={`/teacher/children/${c.id}`}>Attempts</Link>
                      <Link className="t-btn t-btn-sm" to={`/teacher/children/${c.id}/settings`} state={{ child: c }}>Settings</Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="t-stack">
          <section className="t-panel">
            <div className="t-panel-head"><h2>Attempts, last 7 days</h2></div>
            <AttemptsChart days={days} />
          </section>

          <section className="t-panel">
            <div className="t-panel-head"><h2>Recent attempts</h2></div>
            {recent.length === 0 ? (
              <p className="t-empty">No attempts yet.</p>
            ) : (
              <ul className="t-feed">
                {recent.map((a) => (
                  <li key={a.id}>
                    <Avatar child={{ id: a.childId, name: a.childName }} size={28} />
                    <div className="t-list-main">
                      <strong>{a.childName}</strong>
                      <span className="t-muted t-small">{a.activityTitle} · {a.score}%</span>
                    </div>
                    <span className="t-muted t-small">{timeAgo(a.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
