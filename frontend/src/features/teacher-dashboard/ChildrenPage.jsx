import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getChildSettings, usingMock } from './api.js';
import { attentionReason, average } from './stats.js';
import { useClassData } from './useClassData.js';
import { Avatar, SensoryBadges } from './ui.jsx';
import { Icon } from './Icon.jsx';
import { timeAgo } from './format.js';

const SORTS = {
  name: { label: 'Name', compare: (a, b) => a.name.localeCompare(b.name) },
  stars: { label: 'Most stars', compare: (a, b) => b.totalStars - a.totalStars },
  score: { label: 'Lowest score', compare: (a, b) => (a.avgScore ?? 101) - (b.avgScore ?? 101) },
  active: { label: 'Least active', compare: (a, b) => (Date.parse(a.lastActive ?? 0) || 0) - (Date.parse(b.lastActive ?? 0) || 0) },
};

export default function ChildrenPage() {
  const { children, error } = useClassData();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const [sort, setSort] = useState('name');

  const rows = useMemo(() => {
    if (!children) return null;
    const q = query.trim().toLowerCase();
    return children
      .filter((c) => c.name.toLowerCase().includes(q))
      .map((c) => ({
        ...c,
        avgScore: average(c.attempts.map((a) => a.score)),
        reason: attentionReason(c, c.attempts),
        settings: getChildSettings(c),
      }))
      .sort(SORTS[sort].compare);
  }, [children, query, sort]);

  const setQuery = (value) => setParams(value ? { q: value } : {}, { replace: true });

  return (
    <>
      <header className="t-page-head">
        <div>
          <h1>Children</h1>
          <p className="t-muted">Progress and sensory profile for each child</p>
        </div>
      </header>

      {usingMock && <p className="t-banner"><Icon name="alert" size={16} /> Demo data: the teacher endpoints are not on the server yet.</p>}
      {error && <p className="t-error" role="alert">{error}</p>}

      <div className="t-filters">
        <label className="t-search">
          <Icon name="search" size={16} />
          <span className="sr-only">Search children</span>
          <input type="search" placeholder="Search by name" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label className="t-select">
          <span className="t-muted t-small">Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([id, s]) => <option key={id} value={id}>{s.label}</option>)}
          </select>
        </label>
      </div>

      {!rows && !error && <p className="t-muted">Loading…</p>}
      {rows?.length === 0 && <p className="t-empty">No child matches “{query}”.</p>}

      {rows?.length > 0 && (
        <div className="t-cards">
          {rows.map((c) => (
            <article key={c.id} className="t-panel t-child-card">
              <div className="t-person">
                <Avatar child={c} size={44} />
                <div className="t-list-main">
                  <h2>{c.name}</h2>
                  <span className="t-muted t-small">Active {timeAgo(c.lastActive)}</span>
                </div>
                {c.reason
                  ? <span className={`t-chip t-chip-${c.reason.kind}`}>{c.reason.text}</span>
                  : <span className="t-chip t-chip-ok">On track</span>}
              </div>

              <dl className="t-mini-stats">
                <div><dt>Stars</dt><dd>{c.totalStars}</dd></div>
                <div><dt>Attempts</dt><dd>{c.attemptCount}</dd></div>
                <div><dt>Avg score</dt><dd>{c.avgScore !== null ? `${c.avgScore}%` : '–'}</dd></div>
              </dl>

              <SensoryBadges settings={c.settings} />

              <div className="t-actions t-actions-start">
                <Link className="t-btn t-btn-sm" to={`/teacher/children/${c.id}`}>Attempts</Link>
                <Link className="t-btn t-btn-sm" to={`/teacher/children/${c.id}/settings`} state={{ child: c }}>
                  <Icon name="settings" size={14} /> Settings
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
