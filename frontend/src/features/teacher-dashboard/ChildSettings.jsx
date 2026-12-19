import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { SETTING_OPTIONS, validateSettings } from '../../../../shared/contract.js';
import { getChildren, getChildSettings, saveChildSettings } from './api.js';
import { useApiErrorHandler } from './useApiErrorHandler.js';
import { Icon } from './Icon.jsx';

const LABELS = {
  animation: { full: 'Full', reduced: 'Reduced', none: 'None' },
  buttonSize: { large: 'Large', xlarge: 'Extra large' },
  theme: { calm: 'Calm', 'high-contrast': 'High contrast' },
};

export default function ChildSettings() {
  const { id } = useParams();
  const location = useLocation();
  const handleApiError = useApiErrorHandler();
  const [child, setChild] = useState(location.state?.child ?? null);
  const [settings, setSettings] = useState(child ? getChildSettings(child) : null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Opened directly by URL (no state from the dashboard): look the child up.
  useEffect(() => {
    if (child) return;
    getChildren()
      .then((list) => {
        const found = list.find((c) => String(c.id) === id);
        if (!found) return setError('Child not found.');
        setChild(found);
        setSettings(getChildSettings(found));
      })
      .catch((err) => setError(handleApiError(err)));
  }, [child, id, handleApiError]);

  const update = (key, value) => {
    setSettings((s) => ({ ...s, [key]: value }));
    setStatus('');
  };

  async function handleSubmit(e) {
    e.preventDefault();
    const problems = validateSettings(settings);
    if (problems.length) return setError(problems.join('. '));
    setError('');
    setSaving(true);
    try {
      const res = await saveChildSettings(child.id, settings);
      setSettings(res.settings);
      setStatus(`Saved. ${child.name} gets the new settings at the next login.`);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Link className="t-back" to={`/teacher/children/${id}`}><Icon name="back" size={16} /> Back</Link>
      <h1>Sensory settings{child ? `: ${child.name}` : ''}</h1>
      {error && <p className="t-error" role="alert">{error}</p>}

      {settings && (
        <form className="t-panel t-settings" onSubmit={handleSubmit}>
          <fieldset>
            <legend>Sound</legend>
            <label className="t-check">
              <input type="checkbox" checked={settings.sound} onChange={(e) => update('sound', e.target.checked)} />
              Play sounds
            </label>
          </fieldset>

          {['animation', 'buttonSize', 'theme'].map((key) => (
            <fieldset key={key}>
              <legend>{{ animation: 'Animation', buttonSize: 'Button size', theme: 'Theme' }[key]}</legend>
              {SETTING_OPTIONS[key].map((value) => (
                <label key={value} className="t-radio">
                  <input
                    type="radio"
                    name={key}
                    value={value}
                    checked={settings[key] === value}
                    onChange={() => update(key, value)}
                  />
                  {LABELS[key][value] ?? value}
                </label>
              ))}
            </fieldset>
          ))}

          <button type="submit" className="t-btn t-btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save settings'}
          </button>
          {status && <p className="t-ok" role="status">{status}</p>}
        </form>
      )}
    </>
  );
}
