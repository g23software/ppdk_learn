import { useCallback, useEffect, useState } from 'react';
import { MEDIA_MAX_BYTES, MEDIA_TYPES, SKILL_AREAS } from '../../../../shared/contract.js';
import { CategoryTag } from '../teacher-dashboard/ui.jsx';
import { useApiErrorHandler } from '../teacher-dashboard/useApiErrorHandler.js';
import { getAllActivities, removeMedia, updateActivity, uploadMedia } from './contentApi.js';
import '../admin/admin.css';

const CATEGORY_LABELS = {
  numeracy: 'Numeracy', literacy: 'Literacy', cognitive: 'Cognitive',
  communication: 'Communication', 'living-skills': 'Living skills', social: 'Social',
};

// F8: name each activity, choose its skill area, switch it on or off for children,
// and upload its tile picture and instruction audio. Teachers (/teacher/content) and
// admins (/admin/content) share this page. The questions themselves stay in each
// activity's own folder (frontend/src/activities/).
const OPTIONS = { categories: SKILL_AREAS, mediaTypes: MEDIA_TYPES, mediaMaxBytes: MEDIA_MAX_BYTES };

export default function ActivityContent() {
  const handleApiError = useApiErrorHandler();
  const [activities, setActivities] = useState(null);
  const options = OPTIONS;
  const [message, setMessage] = useState({ ok: '', error: '' });

  const load = useCallback(() => {
    getAllActivities()
      .then(setActivities)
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

  async function saveMedia(a, kind, file) {
    setMessage({ ok: '', error: '' });
    const key = kind === 'image' ? 'imageUrl' : 'audioUrl';
    const what = kind === 'image' ? 'Picture' : 'Audio';
    try {
      let url = null;
      if (file) {
        if (file.size > options.mediaMaxBytes[kind]) {
          throw Object.assign(new Error(`${what} must be at most ${options.mediaMaxBytes[kind] / 1024 / 1024} MB.`), { status: 413 });
        }
        url = (await uploadMedia(a.id, kind, file)).url;
      } else {
        await removeMedia(a.id, kind);
      }
      setActivities((list) => list.map((x) => (x.id === a.id ? { ...x, [key]: url } : x)));
      setMessage({ ok: `${what} ${file ? 'uploaded' : 'removed'} for ${a.title}.`, error: '' });
    } catch (err) {
      setMessage({ ok: '', error: handleApiError(err) });
    }
  }

  return (
    <>
      <header className="t-page-head">
        <div>
          <h1>Activity content</h1>
          <p className="t-muted">Shared by every class. Changes reach the children&apos;s tablets the next time the home screen opens.</p>
        </div>
      </header>

      {message.error && <p className="t-error" role="alert">{message.error}</p>}
      {message.ok && <p className="t-ok" role="status">{message.ok}</p>}
      {!activities && !message.error && <p className="t-muted">Loading…</p>}

      {activities && (
        <div className="t-cards">
          {activities.map((a) => (
            <ActivityCard key={a.id} activity={a} options={options} onSave={save} onMedia={saveMedia} />
          ))}
        </div>
      )}
    </>
  );
}

function ActivityCard({ activity: a, options, onSave, onMedia }) {
  const [title, setTitle] = useState(a.title);
  const [category, setCategory] = useState(a.category);
  const changed = title.trim() !== a.title || category !== a.category;

  return (
    <article className={`t-panel a-activity${a.enabled ? '' : ' a-off'}`}>
      <div className="t-panel-head">
        <h2>{a.title}</h2>
        <label className="t-switch">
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
            {options.categories.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c] ?? c}</option>)}
          </select>
        </label>
        <button type="submit" className="t-btn t-btn-primary" disabled={!changed}>Save</button>
      </form>

      <div className="a-media">
        <MediaSlot activity={a} kind="image" label="Tile picture" accept={options.mediaTypes.image}
          empty="No picture: the drawn icon is shown." onMedia={onMedia}>
          {a.imageUrl && <img className="a-media-img" src={a.imageUrl} alt={`Tile picture for ${a.title}`} />}
        </MediaSlot>
        <MediaSlot activity={a} kind="audio" label="Instruction audio" accept={options.mediaTypes.audio}
          empty="No audio: the tablet voice reads the questions." onMedia={onMedia}>
          {a.audioUrl && <audio className="a-media-audio" controls preload="none" src={a.audioUrl} />}
        </MediaSlot>
      </div>
      <p className="t-muted t-small"><CategoryTag category={a.category} /> Module id <code>{a.id}</code></p>
    </article>
  );
}

// One uploadable file: preview, upload (replaces) and remove.
function MediaSlot({ activity, kind, label, accept, empty, onMedia, children }) {
  const has = Boolean(kind === 'image' ? activity.imageUrl : activity.audioUrl);
  const inputId = `media-${activity.id}-${kind}`;
  return (
    <section className="a-media-slot" aria-label={`${label} for ${activity.title}`}>
      <h3>{label}</h3>
      {has ? children : <p className="t-muted t-small">{empty}</p>}
      <div className="a-inline">
        <input id={inputId} className="sr-only" type="file" accept={accept.join(',')}
          onChange={(e) => { const file = e.target.files[0]; e.target.value = ''; if (file) onMedia(activity, kind, file); }} />
        <label htmlFor={inputId} className="t-btn t-btn-sm">{has ? 'Replace' : 'Upload'}</label>
        {has && <button type="button" className="t-btn t-btn-sm" onClick={() => onMedia(activity, kind, null)}>Remove</button>}
      </div>
    </section>
  );
}
