import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { activityStats, average, LOW_SCORE } from './stats.js';
import { useClassData } from './useClassData.js';
import { Avatar, CategoryTag, Stars } from './ui.jsx';
import { Icon } from './Icon.jsx';
import { formatDate, timeAgo } from './format.js';

// One activity module: how the class does in it, child by child.
export default function ActivityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { children, activities, error } = useClassData();

  const data = useMemo(() => {
    if (!children) return null;
    const attempts = children.flatMap((c) =>
      c.attempts.filter((a) => a.activityId === id).map((a) => ({ ...a, child: c })));
    const [activity] = activityStats(activities.filter((a) => a.id === id), attempts);
    if (!activity) return { missing: true };
    const byChild = children
      .map((c) => {
        const mine = attempts.filter((a) => a.child.id === c.id);
        const last = mine.reduce((max, a) => (!max || Date.parse(a.createdAt) > Date.parse(max) ? a.createdAt : max), null);
        return {
          child: c,
          count: mine.length,
          avgScore: average(mine.map((a) => a.score)),
          best: mine.length ? Math.max(...mine.map((a) => a.score)) : null,
          stars: mine.reduce((s, a) => s + a.stars, 0),
          last,
        };
      })
      // Lowest average first, children who never tried it last.
      .sort((a, b) => (a.avgScore ?? 101) - (b.avgScore ?? 101) || a.child.name.localeCompare(b.child.name));
    const recent = [...attempts].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    return { activity, byChild, recent };
  }, [children, activities, id]);

  const back = <Link className="t-back" to="/teacher/activities"><Icon name="back" size={16} /> Activities</Link>;
  if (error) return <>{back}<p className="t-error" role="alert">{error}</p></>;
  if (!data) return <>{back}<p className="t-muted">Loading…</p></>;
  if (data.missing) return <>{back}<p className="t-error" role="alert">Activity not found.</p></>;

  const { activity: a, byChild, recent } = data;
  const tried = byChild.filter((r) => r.count > 0).length;

  return (
    <>
      {back}
      <header className="t-page-head">
        <div>
          <h1>{a.title}</h1>
          <p className="t-muted"><CategoryTag category={a.category} /> · Module id <code>{a.id}</code></p>
        </div>
      </header>

      <div className="t-stats">
        <section className="t-stat t-stat-violet"><h2 className="t-stat-label">Attempts</h2><p className="t-stat-value">{a.count}</p></section>
        <section className="t-stat t-stat-green">
          <h2 className="t-stat-label">Average score</h2>
          <p className="t-stat-value">{a.avgScore ?? '–'}{a.avgScore !== null && <span className="t-stat-unit">%</span>}</p>
        </section>
        <section className="t-stat t-stat-amber"><h2 className="t-stat-label">Stars earned</h2><p className="t-stat-value">{a.stars}</p></section>
        <section className="t-stat">
          <h2 className="t-stat-label">Children who tried it</h2>
          <p className="t-stat-value">{tried} <span className="t-stat-unit">of {byChild.length}</span></p>
        </section>
      </div>

      <div className="t-grid">
        <section className="t-panel">
          <div className="t-panel-head"><h2>By child</h2><span className="t-muted t-small">Lowest score first</span></div>
          <table className="t-table">
            <thead>
              <tr><th>Child</th><th className="t-num">Tries</th><th className="t-num">Avg score</th><th className="t-num">Best</th><th className="t-num">Stars</th><th>Last played</th></tr>
            </thead>
            <tbody>
              {byChild.map((r) => (
                <tr key={r.child.id} className="t-row-link" onClick={() => navigate(`/teacher/children/${r.child.id}`)}>
                  <td>
                    <Link className="t-person" to={`/teacher/children/${r.child.id}`} onClick={(e) => e.stopPropagation()}>
                      <Avatar child={r.child} size={30} /> {r.child.name}
                    </Link>
                  </td>
                  <td className="t-num">{r.count}</td>
                  <td className="t-num">
                    {r.avgScore === null ? '–' : r.avgScore < LOW_SCORE
                      ? <span className="t-chip t-chip-low">{r.avgScore}%</span>
                      : `${r.avgScore}%`}
                  </td>
                  <td className="t-num">{r.best !== null ? `${r.best}%` : '–'}</td>
                  <td className="t-num">{r.stars}</td>
                  <td>{r.last ? timeAgo(r.last) : <span className="t-muted">Not tried yet</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="t-panel">
          <div className="t-panel-head"><h2>All attempts</h2><span className="t-muted t-small">Newest first</span></div>
          {recent.length === 0 ? <p className="t-empty">Nobody has played this activity yet.</p> : (
            <ul className="t-feed">
              {recent.map((at) => (
                <li key={at.id}>
                  <Avatar child={at.child} size={32} />
                  <div className="t-list-main">
                    <strong>{at.child.name}</strong>
                    <span className="t-muted t-small">{at.score}% · {Math.round(at.durationMs / 1000)} s · {formatDate(at.createdAt)}</span>
                  </div>
                  <Stars count={at.stars} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
