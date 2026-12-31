import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { session, usingMock } from './api.js';
import { buildOverview, INACTIVE_DAYS, LOW_SCORE, RANGES } from './stats.js';
import { useClassData } from './useClassData.js';
import { Avatar, CategoryTag, InfoTip } from './ui.jsx';
import { Icon } from './Icon.jsx';
import { timeAgo } from './format.js';

function greeting(date) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function StatCard({ icon, tone, label, value, unit, note, children }) {
  return (
    <section className={`t-stat t-stat-${tone}`}>
      <h2 className="t-stat-label"><span className={`t-stat-icon t-tone-${tone}`}><Icon name={icon} size={16} /></span>{label}</h2>
      <p className="t-stat-value">{value}{unit && <span className="t-stat-unit">{unit}</span>}</p>
      {children}
      <p className="t-muted t-small">{note}</p>
    </section>
  );
}

function Meter({ value, label, category }) {
  return (
    <div className={`t-meter${category ? ` t-cat-${category}` : ''}`} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={label}>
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
  const navigate = useNavigate();
  const { children, activities, loadedAt, error } = useClassData();
  const [rangeId, setRangeId] = useState('7');
  const range = RANGES.find((r) => r.id === rangeId);
  const overview = useMemo(
    () => (children ? buildOverview(children, activities, range.days) : null),
    [children, activities, range.days],
  );
  const teacher = session.get()?.user;

  if (error) return <p className="t-error" role="alert">{error}</p>;
  if (!overview) return <p className="t-muted">Loading class…</p>;

  const { rows, needAttention, totalStars, totalAttempts, avgScore, days, recent } = overview;
  const scoreRows = overview.activities;

  return (
    <>
      <header className="t-page-head">
        <div>
          <h1>{greeting(loadedAt)}, {teacher?.name}</h1>
          <p className="t-muted">{rows.length} children · updated {loadedAt.toLocaleTimeString(undefined, { timeStyle: 'short' })}</p>
        </div>
        <label className="t-select">
          <span className="sr-only">Time range</span>
          <Icon name="calendar" size={16} />
          <select value={rangeId} onChange={(e) => setRangeId(e.target.value)}>
            {RANGES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
          </select>
        </label>
      </header>

      {usingMock && (
        <p className="t-banner"><Icon name="alert" size={16} /> Demo data: the teacher endpoints are not on the server yet.</p>
      )}

      <div className="t-stats">
        <StatCard icon="alert" tone="red" label="Need attention" value={needAttention.length} unit={` of ${rows.length}`}
          note={`${rows.length - needAttention.length} on track`} />
        <StatCard icon="star" tone="amber" label="Stars earned" value={totalStars} note={`${totalAttempts} attempts · ${range.label.toLowerCase()}`} />
        <StatCard icon="target" tone="green" label="Average score" value={avgScore ?? '–'} unit={avgScore !== null ? '%' : ''}
          note={range.label}>
          {avgScore !== null && <Meter value={avgScore} label="Average score" />}
        </StatCard>
        <StatCard icon="activity" tone="violet" label="Attempts" value={totalAttempts} note={range.label} />
      </div>

      <div className="t-grid">
        <div className="t-stack">
        <section className="t-panel">
          <div className="t-panel-head">
            <h2 className="t-head-with-tip">
              Children needing attention <span className="t-count">{needAttention.length}</span>
              <InfoTip label="How we flag children">
                <strong>How we flag:</strong> never played, no activity in {INACTIVE_DAYS}+ days, or average score below {LOW_SCORE}%.
              </InfoTip>
            </h2>
            <Link className="t-link-sm" to="/teacher/children">All children</Link>
          </div>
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
            <h2>All children</h2>
            <span className="t-muted t-small">{range.label}</span>
          </div>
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
                <tr key={c.id} className="t-row-link" onClick={() => navigate(`/teacher/children/${c.id}`)}>
                  <td>
                    <Link className="t-person" to={`/teacher/children/${c.id}`} onClick={(e) => e.stopPropagation()}>
                      <Avatar child={c} size={34} />{c.name}
                    </Link>
                  </td>
                  <td className="t-num">{c.rangeStars}</td>
                  <td className="t-num">{c.ranged.length}</td>
                  <td className="t-num">{c.avgScore !== null ? `${c.avgScore}%` : '–'}</td>
                  <td>{timeAgo(c.lastActive)}</td>
                  <td>
                    <div className="t-actions">
                      <Link className="t-btn t-btn-sm" to={`/teacher/children/${c.id}/settings`} state={{ child: c }}
                        onClick={(e) => e.stopPropagation()}>
                        <Icon name="settings" size={14} /> Settings
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

          <section className="t-panel">
            <div className="t-panel-head"><h2>Recent attempts</h2></div>
            {recent.length === 0 ? (
              <p className="t-empty">No attempts in this period.</p>
            ) : (
              <ul className="t-feed">
                {recent.map((a) => (
                  <li key={a.id}>
                    <Avatar child={{ id: a.childId, name: a.childName, avatar: a.childAvatar }} size={32} />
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

        <div className="t-stack">
        <section className="t-panel">
          <div className="t-panel-head">
            <h2>Score by activity</h2>
            <Link className="t-link-sm" to="/teacher/activities">Activities</Link>
          </div>
          {scoreRows.length === 0 ? (
            <p className="t-empty">No attempts in this period.</p>
          ) : (
            <ul className="t-activity-list">
              {scoreRows.map((a) => (
                <li key={a.id}>
                  <div className="t-activity-row">
                    <span>{a.title}</span>
                    <span className="t-num">{a.avgScore}%</span>
                  </div>
                  <Meter value={a.avgScore} label={`${a.title} average score`} category={a.category} />
                  <span className="t-activity-meta">
                    <CategoryTag category={a.category} />
                    <span className="t-muted t-small">{a.count} {a.count === 1 ? 'try' : 'tries'}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
          <section className="t-panel">
            <div className="t-panel-head"><h2>Attempts, last 7 days</h2></div>
            <AttemptsChart days={days} />
          </section>
        </div>
      </div>
    </>
  );
}
