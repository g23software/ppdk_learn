import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { SETTING_OPTIONS, validateSettings } from '../../../../shared/contract.js';
import { getChildren, getChildSettings, saveChildSettings } from './api.js';
import { useApiErrorHandler } from './useApiErrorHandler.js';
import { Icon } from './Icon.jsx';

// What each setting does on the child's tablet (applied by src/accessibility),
// so the teacher can choose without guessing. Sizes match accessibility/defaults.js.
const GROUPS = [
  {
    key: 'sound',
    title: 'Sound',
    about: 'Sounds that play when the child taps an answer and gets feedback.',
    options: {
      true: { label: 'On', hint: 'Feedback sounds play after each answer.' },
      false: { label: 'Off', hint: 'Silent. Feedback is shown on screen only. For children upset by noise.' },
    },
  },
  {
    key: 'animation',
    title: 'Animation',
    about: 'How much buttons, stars and rewards move on screen.',
    options: {
      full: { label: 'Full', hint: 'Things slide and bounce. The most lively.' },
      reduced: { label: 'Reduced', hint: 'Quick fades only, nothing slides. For children distracted by movement.' },
      none: { label: 'None', hint: 'Everything changes at once, no movement. For children very sensitive to motion.' },
    },
    note: 'If the tablet itself asks for less motion, Full is shown as Reduced.',
  },
  {
    key: 'buttonSize',
    title: 'Button size',
    about: 'How big the answer buttons and their text are.',
    options: {
      large: { label: 'Large', hint: '64 px buttons, 20 px text. Fine for most children.' },
      xlarge: { label: 'Extra large', hint: '96 px buttons, 24 px text. For children who find tapping hard or have low vision.' },
    },
  },
  {
    key: 'theme',
    title: 'Theme',
    about: 'The colours of the child\'s screens.',
    options: {
      calm: { label: 'Calm', hint: 'Soft green and cream. Gentle on the eyes.' },
      'high-contrast': { label: 'High contrast', hint: 'Black on white with thick borders. For low vision or children who need very clear edges.' },
    },
  },
];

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
          {GROUPS.map((g) => (
            <fieldset key={g.key} aria-describedby={`about-${g.key}`}>
              <legend>{g.title}</legend>
              <p id={`about-${g.key}`} className="t-setting-about">{g.about}</p>
              <div className="t-setting-options">
                {SETTING_OPTIONS[g.key].map((value) => {
                  const opt = g.options[String(value)] ?? { label: String(value), hint: '' };
                  const hintId = `hint-${g.key}-${value}`;
                  return (
                    <label key={String(value)} className="t-radio t-setting-option">
                      <input
                        type="radio"
                        name={g.key}
                        value={String(value)}
                        checked={settings[g.key] === value}
                        onChange={() => update(g.key, value)}
                        aria-describedby={hintId}
                      />
                      <span>
                        <strong>{opt.label}</strong>
                        <span id={hintId} className="t-setting-hint">{opt.hint}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {g.note && <p className="t-muted t-small">{g.note}</p>}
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
