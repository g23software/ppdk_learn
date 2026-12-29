import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { usingMock } from './api.js';
import { activityStats } from './stats.js';
import { useClassData } from './useClassData.js';
import { CategoryTag } from './ui.jsx';
import { Icon } from './Icon.jsx';

// Lists the activity modules the server knows (GET /api/activities).
// A new activity module shows up here on its own: nothing on this page changes.
export default function ActivitiesPage() {
  const { children, activities, error } = useClassData();

  const rows = useMemo(() => {
    if (!children) return null;
    const attempts = children.flatMap((c) => c.attempts);
    return activityStats(activities, attempts);
  }, [children, activities]);

  return (
    <>
      <header className="t-page-head">
        <div>
          <h1>Activities</h1>
          <p className="t-muted">Every activity module in the app and how the class does in it</p>
        </div>
      </header>

      {usingMock && <p className="t-banner"><Icon name="alert" size={16} /> Demo data: the teacher endpoints are not on the server yet.</p>}
      {error && <p className="t-error" role="alert">{error}</p>}
      {!rows && !error && <p className="t-muted">Loading…</p>}

      {rows && (
        <div className="t-cards">
          {rows.map((a) => (
            <article key={a.id} className="t-panel t-activity-card t-click-card">
              <div className="t-panel-head">
                <h2><Link className="t-card-link" to={`/teacher/activities/${a.id}`}>{a.title}</Link></h2>
                <CategoryTag category={a.category} />
              </div>
              <dl className="t-mini-stats">
                <div><dt>Attempts</dt><dd>{a.count}</dd></div>
                <div><dt>Avg score</dt><dd>{a.avgScore !== null ? `${a.avgScore}%` : '–'}</dd></div>
                <div><dt>Avg time</dt><dd>{a.avgSeconds !== null ? `${a.avgSeconds} s` : '–'}</dd></div>
              </dl>
              <div className={`t-meter t-cat-${a.category}`} role="meter" aria-valuemin={0} aria-valuemax={100}
                aria-valuenow={a.avgScore ?? 0} aria-label={`${a.title} average score`}>
                <span style={{ width: `${a.avgScore ?? 0}%` }} />
              </div>
              <p className="t-muted t-small">Module id: <code>{a.id}</code> · {a.stars} stars earned</p>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
