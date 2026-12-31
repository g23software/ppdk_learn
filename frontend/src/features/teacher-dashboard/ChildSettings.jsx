import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { SETTING_OPTIONS, validateSettings } from '../../../../shared/contract.js';
import { getChildren, getChildSettings, saveChildSettings } from './api.js';
import { useApiErrorHandler } from './useApiErrorHandler.js';
import { Icon } from './Icon.jsx';
import { InfoTip } from './ui.jsx';

// What each setting does on the child's tablet (applied by src/accessibility),
// so the teacher can choose without guessing. Sizes match accessibility/defaults.js.
const GROUPS = [
  {
    key: 'sound',
    title: 'Sound',
    about: 'Spoken words and sound effects in activities: the question is read aloud, each answer is said when the child points at it, and a sound plays after every answer.',
    options: {
      true: { label: 'On', hint: 'Questions and answers are read aloud, with sounds for right and wrong answers.' },
      false: { label: 'Off', hint: 'Silent. Nothing is read aloud; feedback is shown on screen only. For children upset by noise.' },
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
        <div className="t-settings-layout">
          <form className="t-panel t-settings" onSubmit={handleSubmit}>
            {GROUPS.map((g) => (
              <fieldset key={g.key}>
                <legend className="t-head-with-tip">
                  {g.title}
                  <InfoTip label={`About ${g.title}`}>
                    <strong>{g.about}</strong>
                    {Object.values(g.options).map((o) => <span key={o.label} className="t-tip-line"><b>{o.label}:</b> {o.hint}</span>)}
                    {g.note && <span className="t-tip-line">{g.note}</span>}
                  </InfoTip>
                </legend>
                <div className="t-setting-options">
                  {SETTING_OPTIONS[g.key].map((value) => {
                    const opt = g.options[String(value)] ?? { label: String(value), hint: '' };
                    const hintId = `hint-${g.key}-${value}`;
                    return (
                      <label key={String(value)} className="t-setting-option" title={opt.hint}>
                        <input
                          className="sr-only"
                          type="radio"
                          name={g.key}
                          value={String(value)}
                          checked={settings[g.key] === value}
                          onChange={() => update(g.key, value)}
                          aria-describedby={hintId}
                        />
                        <OptionVisual group={g.key} value={value} />
                        <strong>{opt.label}</strong>
                        <span id={hintId} className="sr-only">{opt.hint}</span>
                        <span className="t-setting-tick" aria-hidden="true"><Icon name="check" size={14} /></span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            <div className="t-settings-actions">
              <button type="submit" className="t-btn t-btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save settings'}
              </button>
              {status && <p className="t-ok" role="status">{status}</p>}
            </div>
          </form>

          <aside className="t-panel t-preview" aria-label={`Preview of ${child.name}'s screen`}>
            <h2>What {child.name} will see</h2>
            <ChildPreview settings={settings} />
            <p className="t-muted t-small">Applied on the tablet at the next login.</p>
          </aside>
        </div>
      )}
    </>
  );
}

// A small picture of what each option changes, instead of a paragraph of text.
function OptionVisual({ group, value }) {
  if (group === 'sound') {
    return <span className="t-ov t-ov-sound"><Icon name={value ? 'sound' : 'mute'} size={30} /></span>;
  }
  if (group === 'animation') {
    return <span className="t-ov t-ov-motion"><span className={`t-ov-ball t-move-${value}`} /></span>;
  }
  if (group === 'buttonSize') {
    return <span className="t-ov t-ov-size"><span className={`t-ov-btn t-ov-btn-${value}`}>3</span></span>;
  }
  return (
    <span className={`t-ov t-ov-theme t-theme-${value}`}>
      <span className="t-ov-screen"><span /><span /><span /></span>
    </span>
  );
}

// A mock activity screen drawn with the chosen settings.
function ChildPreview({ settings }) {
  return (
    <div className={`t-mock t-theme-${settings.theme} t-mock-${settings.buttonSize}`}>
      <div className="t-mock-top">
        <span>How many apples?</span>
        <Icon name={settings.sound ? 'sound' : 'mute'} size={20} />
      </div>
      <div className="t-mock-apples" aria-hidden="true">🍎🍎🍎</div>
      <div className="t-mock-answers">
        <span className="t-mock-btn">2</span>
        <span className="t-mock-btn t-mock-btn-right">3</span>
        <span className="t-mock-btn">4</span>
      </div>
      <div className="t-mock-reward">
        <span className={`t-mock-star t-move-${settings.animation}`} aria-hidden="true">★</span>
        <span>Well done!</span>
      </div>
    </div>
  );
}
