import { useCallback, useEffect, useState } from 'react';
import { CategoryTag } from '../teacher-dashboard/ui.jsx';
import { useApiErrorHandler } from '../teacher-dashboard/useApiErrorHandler.js';
import { getAllActivities, getOptions, updateActivity } from './adminApi.js';
import './admin.css';

const CATEGORY_LABELS = {
  numeracy: 'Numeracy', literacy: 'Literacy', cognitive: 'Cognitive',
  communication: 'Communication', 'living-skills': 'Living skills', social: 'Social',
};

// F8 (simplified): name each activity, choose its skill area, switch it on or off for children.
// The questions, pictures and sounds stay in each activity's own folder (frontend/src/activities/).
export default function AdminContent() {
  const handleApiError = useApiErrorHandler();
  const [activities, setActivities] = useState(null);
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState({ ok: '', error: '' });

  const load = useCallback(() => {
    Promise.all([getAllActivities(), getOptions()])
      .then(([list, options]) => { setActivities(list); setCategories(options.categories); })
      .catch((err) => setMessage({ ok: '', error: handleApiError(err) }));
  }, [handleApiError]);
  useEffect(load, [load]);

  async function save(id, changes, okText) {
    setMessage({ ok: '', error: '' });
    try {
      const saved = await updateActivity(id, changes);
      setActivities((list) => list.map((a) => (a.id === id ? saved : a)));
      setMessage({ ok: okText, error: '' });
    } catch (err) {
      setMessage({ ok: '', error: handleApiError(err) });
    }
  }

  return (
    <>
      <header className="t-page-head">
        <div>
          <h1>Activity content</h1>
          <p className="t-muted">Switched-off activities disappear from the children&apos;s home screen the next time it opens.</p>
        </div>
      </header>

      {message.error && <p className="t-error" role="alert">{message.error}</p>}
      {message.ok && <p className="t-ok" role="status">{message.ok}</p>}
      {!activities && !message.error && <p className="t-muted">Loading…</p>}

      {activities && (
        <div className="t-cards">
          {activities.map((a) => (
            <ActivityCard key={a.id} activity={a} categories={categories} onSave={save} />
          ))}
        </div>
      )}
    </>
  );
}

function ActivityCard({ activity: a, categories, onSave }) {
  const [title, setTitle] = useState(a.title);
  const [category, setCategory] = useState(a.category);
  const changed = title.trim() !== a.title || category !== a.category;

  return (
    <article className={`t-panel a-activity${a.enabled ? '' : ' a-off'}`}>
      <div className="t-panel-head">
        <CategoryTag category={a.category} />
        <label className="a-switch">
          <input type="checkbox" checked={a.enabled}
            onChange={(e) => onSave(a.id, { enabled: e.target.checked }, `${a.title} is ${e.target.checked ? 'on' : 'off'} for children.`)} />
          <span aria-hidden="true" />
          {a.enabled ? 'On for children' : 'Off'}
        </label>
      </div>
      <form className="a-form a-form-flat" onSubmit={(e) => { e.preventDefault(); onSave(a.id, { title: title.trim(), category }, `${title.trim()} saved.`); }}>
        <label>Title<input className="a-input" required maxLength={60} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <label>Skill area
          <select className="a-input" value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c] ?? c}</option>)}
          </select>
        </label>
        <p className="t-muted t-small">Module id <code>{a.id}</code></p>
        <button type="submit" className="t-btn t-btn-primary" disabled={!changed}>Save</button>
      </form>
    </article>
  );
}
