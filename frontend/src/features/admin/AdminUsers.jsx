import { useCallback, useEffect, useState } from 'react';
import { Avatar } from '../teacher-dashboard/ui.jsx';
import { useApiErrorHandler } from '../teacher-dashboard/useApiErrorHandler.js';
import { createUser, getOptions, getUsers, updateUser } from './adminApi.js';
import './admin.css';

// Administrator: create teachers and children, put each child in a class, reset PINs and passwords.
export default function AdminUsers() {
  const handleApiError = useApiErrorHandler();
  const [users, setUsers] = useState(null);
  const [avatars, setAvatars] = useState([]);
  const [message, setMessage] = useState({ ok: '', error: '' });

  const load = useCallback(() => {
    Promise.all([getUsers(), getOptions()])
      .then(([list, options]) => { setUsers(list); setAvatars(options.avatars); })
      .catch((err) => setMessage({ ok: '', error: handleApiError(err) }));
  }, [handleApiError]);
  useEffect(load, [load]);

  // Runs a change, shows the result, reloads the list.
  const run = async (action, okText) => {
    setMessage({ ok: '', error: '' });
    try {
      await action();
      setMessage({ ok: okText, error: '' });
      load();
      return true;
    } catch (err) {
      setMessage({ ok: '', error: handleApiError(err) });
      return false;
    }
  };

  if (!users) return <><h1>Users &amp; classes</h1>{message.error ? <p className="t-error" role="alert">{message.error}</p> : <p className="t-muted">Loading…</p>}</>;

  const teachers = users.filter((u) => u.role === 'teacher');
  const children = users.filter((u) => u.role === 'child');
  const classSize = (id) => children.filter((c) => c.teacherId === id).length;

  return (
    <>
      <header className="t-page-head">
        <div>
          <h1>Users &amp; classes</h1>
          <p className="t-muted">{teachers.length} teachers · {children.length} children. A teacher only sees the children in their class.</p>
        </div>
      </header>

      {message.error && <p className="t-error" role="alert">{message.error}</p>}
      {message.ok && <p className="t-ok" role="status">{message.ok}</p>}

      <div className="t-grid">
        <section className="t-panel">
          <div className="t-panel-head"><h2>Children</h2></div>
          <table className="t-table">
            <thead><tr><th>Child</th><th>Class</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {children.map((c) => (
                <tr key={c.id}>
                  <td><span className="t-person"><Avatar child={c} size={32} /> {c.name}</span></td>
                  <td>
                    <label className="t-select a-select">
                      <span className="sr-only">Class teacher for {c.name}</span>
                      <select value={c.teacherId ?? ''} onChange={(e) => run(() => updateUser(c.id, { teacherId: Number(e.target.value) }), `${c.name} moved to a new class.`)}>
                        {c.teacherId === null && <option value="">No class</option>}
                        {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                      </select>
                    </label>
                  </td>
                  <td><ResetSecret kind="pin" name={c.name} onSave={(pin) => run(() => updateUser(c.id, { pin }), `New PIN saved for ${c.name}.`)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="t-stack">
          <section className="t-panel">
            <div className="t-panel-head"><h2>Teachers</h2></div>
            <table className="t-table">
              <thead><tr><th>Teacher</th><th className="t-num">Children</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {teachers.map((t) => (
                  <tr key={t.id}>
                    <td><strong>{t.name}</strong><br /><span className="t-muted t-small">{t.username}</span></td>
                    <td className="t-num">{classSize(t.id)}</td>
                    <td><ResetSecret kind="password" name={t.name} onSave={(password) => run(() => updateUser(t.id, { password }), `New password saved for ${t.name}.`)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <AddChild avatars={avatars} teachers={teachers} onAdd={(body) => run(() => createUser({ role: 'child', ...body }), `${body.name} added.`)} />
          <AddTeacher onAdd={(body) => run(() => createUser({ role: 'teacher', ...body }), `${body.name} added. They can log in as ${body.username}.`)} />
        </div>
      </div>
    </>
  );
}

// "Reset PIN" / "Reset password": opens a small field in the row.
function ResetSecret({ kind, name, onSave }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const isPin = kind === 'pin';
  if (!open) {
    return <button type="button" className="t-btn t-btn-sm" onClick={() => setOpen(true)}>Reset {isPin ? 'PIN' : 'password'}</button>;
  }
  return (
    <form className="a-inline" onSubmit={async (e) => { e.preventDefault(); if (await onSave(value)) { setOpen(false); setValue(''); } }}>
      <label className="sr-only" htmlFor={`secret-${kind}-${name}`}>New {isPin ? 'PIN' : 'password'} for {name}</label>
      <input id={`secret-${kind}-${name}`} className="a-input" type={isPin ? 'text' : 'password'} autoFocus
        inputMode={isPin ? 'numeric' : undefined} maxLength={isPin ? 4 : 100} placeholder={isPin ? '4 digits' : '8+ characters'}
        pattern={isPin ? '\\d{4}' : '.{8,}'} required value={value} onChange={(e) => setValue(e.target.value)} />
      <button type="submit" className="t-btn t-btn-sm t-btn-primary">Save</button>
      <button type="button" className="t-btn t-btn-sm" onClick={() => setOpen(false)}>Cancel</button>
    </form>
  );
}

function AddChild({ avatars, teachers, onAdd }) {
  const empty = { name: '', avatar: avatars[0] ?? 'cat', pin: '', teacherId: teachers[0]?.id ?? '' };
  const [form, setForm] = useState(empty);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <form className="t-panel a-form" onSubmit={async (e) => {
      e.preventDefault();
      if (await onAdd({ ...form, name: form.name.trim(), teacherId: Number(form.teacherId) })) setForm(empty);
    }}>
      <h2>Add a child</h2>
      <label>Name<input className="a-input" required maxLength={40} value={form.name} onChange={set('name')} /></label>
      <fieldset className="a-avatars">
        <legend>Picture</legend>
        {avatars.map((a) => (
          <label key={a} className="a-avatar-pick">
            <input className="sr-only" type="radio" name="new-avatar" value={a} checked={form.avatar === a} onChange={set('avatar')} />
            <Avatar child={{ avatar: a }} size={44} />
            <span className="sr-only">{a}</span>
          </label>
        ))}
      </fieldset>
      <div className="a-row">
        <label>PIN<input className="a-input" required inputMode="numeric" pattern="\d{4}" maxLength={4} placeholder="4 digits" value={form.pin} onChange={set('pin')} /></label>
        <label>Class
          <select className="a-input" required value={form.teacherId} onChange={set('teacherId')}>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
      </div>
      <button type="submit" className="t-btn t-btn-primary">Add child</button>
    </form>
  );
}

function AddTeacher({ onAdd }) {
  const empty = { name: '', username: '', password: '' };
  const [form, setForm] = useState(empty);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <form className="t-panel a-form" onSubmit={async (e) => {
      e.preventDefault();
      if (await onAdd({ ...form, name: form.name.trim(), username: form.username.trim().toLowerCase() })) setForm(empty);
    }}>
      <h2>Add a teacher</h2>
      <label>Name<input className="a-input" required maxLength={40} value={form.name} onChange={set('name')} /></label>
      <div className="a-row">
        <label>Username<input className="a-input" required pattern="[a-zA-Z0-9._\-]{3,30}" autoComplete="off" value={form.username} onChange={set('username')} /></label>
        <label>Password<input className="a-input" required type="password" minLength={8} autoComplete="new-password" placeholder="8+ characters" value={form.password} onChange={set('password')} /></label>
      </div>
      <button type="submit" className="t-btn t-btn-primary">Add teacher</button>
    </form>
  );
}
