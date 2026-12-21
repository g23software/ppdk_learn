import { useEffect, useState } from 'react';
import { useAccessibility } from './useAccessibility.js';
import { loadChild, setReducedMotion, syncFromSession, unpinChild } from './store.js';
import { BUTTON_MIN_PX } from './defaults.js';

const ADAM = {
  id: 2,
  name: 'Adam',
  role: 'child',
  settings: { sound: true, animation: 'full', buttonSize: 'large', theme: 'calm' },
};

const MEI = {
  id: 3,
  name: 'Mei',
  role: 'child',
  settings: { sound: false, animation: 'reduced', buttonSize: 'xlarge', theme: 'high-contrast' },
};

const UNSAVED = { id: 9, name: 'Preview', role: 'child' };

function Choice({ pressed, onClick, children }) {
  return (
    <button type="button" className="a11y-button a11y-choice" aria-pressed={pressed} onClick={onClick}>
      {children}
    </button>
  );
}

export default function AccessibilityPreview() {
  const sensory = useAccessibility();
  const [measured, setMeasured] = useState({ width: 0, height: 0 });
  const [vars, setVars] = useState({ button: '', duration: '', distance: '', bg: '', text: '', transition: '' });

  useEffect(() => {
    const signedIn = typeof sessionStorage !== 'undefined'
      && sessionStorage.getItem('ppdk.child');
    if (!signedIn) loadChild(ADAM, undefined, { pin: true });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const styles = getComputedStyle(root);
    const sample = document.getElementById('sample-button');
    const box = sample ? sample.getBoundingClientRect() : { width: 0, height: 0 };
    setMeasured({ width: Math.round(box.width), height: Math.round(box.height) });
    setVars({
      button: styles.getPropertyValue('--button-min-size').trim(),
      duration: styles.getPropertyValue('--animation-duration').trim(),
      distance: styles.getPropertyValue('--animation-distance').trim(),
      bg: styles.getPropertyValue('--a11y-color-bg').trim(),
      text: styles.getPropertyValue('--a11y-color-text').trim(),
      transition: styles.getPropertyValue('--a11y-transition').trim(),
    });
  }, [sensory.settings, sensory.effectiveAnimation, sensory.reducedMotion]);

  const { settings } = sensory;
  const min = BUTTON_MIN_PX[settings.buttonSize];

  return (
    <main className="a11y-preview">
      <div className="a11y-preview-wrap">
        <header>
          <h1>Sensory profile</h1>
          <p>Preview for the accessibility module. Each child keeps a separate profile.</p>
        </header>

        <section className="a11y-card" aria-label="Child">
          <h2>Child</h2>
          <div className="a11y-row">
            <Choice pressed={sensory.childId === ADAM.id} onClick={() => loadChild(ADAM, undefined, { pin: true })}>
              Adam
            </Choice>
            <Choice pressed={sensory.childId === MEI.id} onClick={() => loadChild(MEI, undefined, { pin: true })}>
              Mei
            </Choice>
            <Choice pressed={sensory.childId === UNSAVED.id} onClick={() => loadChild(UNSAVED, undefined, { pin: true })}>
              No saved profile
            </Choice>
            <Choice
              pressed={false}
              onClick={() => {
                unpinChild();
                syncFromSession();
              }}
            >
              Signed-in child
            </Choice>
          </div>
        </section>

        <section className="a11y-card" aria-label="Sound">
          <h2>Sound</h2>
          <div className="a11y-row">
            <Choice pressed={settings.sound === true} onClick={() => sensory.updateSetting('sound', 'on')}>On</Choice>
            <Choice pressed={settings.sound === false} onClick={() => sensory.updateSetting('sound', 'off')}>Off</Choice>
          </div>
          <p id="sound-gate">{sensory.soundEnabled ? 'Interaction sounds can play.' : 'Interaction sounds are suppressed.'}</p>
        </section>

        <section className="a11y-card" aria-label="Animation">
          <h2>Animation</h2>
          <div className="a11y-row">
            {['full', 'reduced', 'none'].map((value) => (
              <Choice key={value} pressed={settings.animation === value} onClick={() => sensory.updateSetting('animation', value)}>
                {value}
              </Choice>
            ))}
          </div>
          <div className="a11y-row">
            <Choice pressed={sensory.reducedMotion} onClick={() => setReducedMotion(true)}>Browser reduced motion</Choice>
            <Choice pressed={!sensory.reducedMotion} onClick={() => setReducedMotion(false)}>Browser motion allowed</Choice>
          </div>
        </section>

        <section className="a11y-card" aria-label="Button size">
          <h2>Button size</h2>
          <div className="a11y-row">
            <Choice pressed={settings.buttonSize === 'large'} onClick={() => sensory.updateSetting('buttonSize', 'large')}>Large</Choice>
            <Choice pressed={settings.buttonSize === 'xlarge'} onClick={() => sensory.updateSetting('buttonSize', 'extra-large')}>Extra large</Choice>
          </div>
        </section>

        <section className="a11y-card" aria-label="Theme">
          <h2>Theme</h2>
          <div className="a11y-row">
            <Choice pressed={settings.theme === 'calm'} onClick={() => sensory.updateSetting('theme', 'calm')}>Calm</Choice>
            <Choice pressed={settings.theme === 'high-contrast'} onClick={() => sensory.updateSetting('theme', 'high-contrast')}>High contrast</Choice>
          </div>
        </section>

        <section className="a11y-card a11y-surface" aria-label="Sample">
          <h2>Sample control</h2>
          <button type="button" className="a11y-button" id="sample-button">
            <span className="a11y-mark" aria-hidden="true" />
            Tap
          </button>
          <ul className="a11y-facts">
            <li><span>Child</span><strong id="sensory-child">{sensory.childId ?? 'none'}</strong></li>
            <li><span>Source</span><strong id="sensory-source">{sensory.source}</strong></li>
            <li><span>Sound</span><strong id="sensory-sound">{settings.sound ? 'on' : 'off'}</strong></li>
            <li><span>Animation</span><strong id="sensory-animation">{settings.animation}</strong></li>
            <li><span>Effective motion</span><strong id="sensory-effective">{sensory.effectiveAnimation}</strong></li>
            <li><span>Button size</span><strong id="sensory-button-size">{settings.buttonSize}</strong></li>
            <li><span>Theme</span><strong id="sensory-theme">{settings.theme}</strong></li>
            <li><span>Min target</span><strong id="var-button-min">{vars.button}</strong></li>
            <li><span>Duration</span><strong id="var-duration">{vars.duration}</strong></li>
            <li><span>Distance</span><strong id="var-distance">{vars.distance}</strong></li>
            <li><span>Background</span><strong id="var-bg">{vars.bg}</strong></li>
            <li><span>Text</span><strong id="var-text">{vars.text}</strong></li>
            <li><span>Transition</span><strong id="var-transition">{vars.transition || 'none'}</strong></li>
            <li><span>Measured</span><strong id="sample-size">{measured.width}×{measured.height}</strong></li>
            <li><span>Expected min</span><strong id="expected-min">{min}px</strong></li>
          </ul>
        </section>
      </div>
    </main>
  );
}
