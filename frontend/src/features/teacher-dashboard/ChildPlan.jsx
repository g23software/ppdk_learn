import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DIFFICULTIES, DIFFICULTY_RULES } from '../../../../shared/contract.js';
import { getChildPlan, getChildren, saveChildPlan } from './api.js';
import { useApiErrorHandler } from './useApiErrorHandler.js';
import { Avatar, CategoryTag, InfoTip } from './ui.jsx';
import { Icon } from './Icon.jsx';

const LEVEL_LABEL = { easy: 'Easy', normal: 'Normal', hard: 'Hard' };
const describe = (level) => {
  const r = DIFFICULTY_RULES[level];
  return `${r.rounds} questions, ${r.choices} answer buttons`;
};

// F5: the teacher picks which activities a child gets and how hard each one is.
export default function ChildPlan() {
  const { id } = useParams();
  const handleApiError = useApiErrorHandler();
  const [child, setChild] = useState(null);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([getChildren(), getChildPlan(id)])
      .then(([list, plan]) => {
        const found = list.find((c) => String(c.id) === id);
        if (!found) return setError('Child not found.');
        setChild(found);
        setRows(plan.activities);
      })
      .catch((err) => setError(handleApiError(err)));
  }, [id, handleApiError]);

  const back = <Link className="t-back" to={`/teacher/children/${id}`}><Icon name="back" size={16} /> {child?.name ?? 'Child'}</Link>;
  if (error && !rows) return <>{back}<p className="t-error" role="alert">{error}</p></>;
  if (!rows) return <>{back}<p className="t-muted">Loading…</p></>;

  function change(activityId, patch) {
    setStatus('');
    setRows((list) => list.map((r) => (r.id === activityId ? { ...r, ...patch } : r)));
  }

  async function save() {
    setSaving(true);
    setError('');
    try {
      const plan = await saveChildPlan(id, rows.map(({ id: a, assigned, difficulty }) => ({ id: a, assigned, difficulty })));
      setRows(plan.activities);
      setStatus('Saved. The tablet uses it the next time the home screen opens.');
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setSaving(false);
    }
  }

  const playable = rows.filter((r) => r.enabled && r.assigned).length;

  return (
    <>
      {back}
      <header className="t-page-head">
        <div className="t-person t-person-lg">
          <Avatar child={child} size={52} />
          <div>
            <h1>Activities for {child.name}</h1>
            <p className="t-muted">{playable} of {rows.length} activities on {child.name}'s tablet</p>
          </div>
        </div>
        <button type="button" className="t-btn t-btn-primary" onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save plan'}
        </button>
      </header>

      {status && <p className="t-banner t-banner-ok" role="status"><Icon name="check" size={16} /> {status}</p>}
      {error && <p className="t-error" role="alert">{error}</p>}

      <section className="t-panel">
        <div className="t-panel-head">
          <h2>Assigned activities <InfoTip label="What do the levels change?">
            {DIFFICULTIES.map((d) => <span key={d} className="t-tip-line"><strong>{LEVEL_LABEL[d]}:</strong> {describe(d)}.</span>)}
            Every activity uses the same levels, so a new activity gets them too.
          </InfoTip></h2>
        </div>
        <ul className="t-plan-list">
          {rows.map((r) => (
            <li key={r.id} className={`t-plan-row${r.enabled && r.assigned ? '' : ' t-plan-off'}`}>
              <label className="t-switch">
                <input type="checkbox" checked={r.assigned} disabled={!r.enabled}
                  onChange={(e) => change(r.id, { assigned: e.target.checked })} />
                <span aria-hidden="true" />
                <span className="sr-only">Assign {r.title}</span>
              </label>
              <div className="t-plan-name">
                <strong>{r.title}</strong>
                <span className="t-person">
                  <CategoryTag category={r.category} />
                  {!r.enabled && <span className="t-muted t-small">Switched off by the admin</span>}
                </span>
              </div>
              <fieldset className="t-seg" disabled={!r.enabled || !r.assigned}>
                <legend className="sr-only">Difficulty of {r.title}</legend>
                {DIFFICULTIES.map((d) => (
                  <label key={d} title={describe(d)}>
                    <input type="radio" name={`level-${r.id}`} value={d} checked={r.difficulty === d}
                      onChange={() => change(r.id, { difficulty: d })} />
                    <span>{LEVEL_LABEL[d]}</span>
                  </label>
                ))}
              </fieldset>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
