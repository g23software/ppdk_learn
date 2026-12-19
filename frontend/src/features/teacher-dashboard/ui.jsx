// Small shared pieces for the teacher pages.

const TINTS = ['#dcebe5', '#e3e8f4', '#f3e6d8', '#ece3f1'];

export function Avatar({ child, size = 36 }) {
  const initials = child.name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  return (
    <span
      className="t-avatar"
      aria-hidden="true"
      style={{ width: size, height: size, background: TINTS[child.id % TINTS.length] }}
    >
      {initials}
    </span>
  );
}

export function Stars({ count }) {
  return (
    <span className="t-stars" aria-label={`${count} of 3 stars`}>
      {'★'.repeat(count)}<span className="t-stars-empty">{'★'.repeat(3 - count)}</span>
    </span>
  );
}

const CATEGORY_LABELS = { numeracy: 'Numeracy', literacy: 'Literacy', cognitive: 'Cognitive', 'living-skills': 'Living skills' };

// Colour follows the activity category, never its rank.
export function CategoryTag({ category }) {
  const known = category in CATEGORY_LABELS;
  return (
    <span className={`t-cat t-cat-${known ? category : 'other'}`}>
      <span className="t-cat-dot" aria-hidden="true" />
      {CATEGORY_LABELS[category] ?? 'Other'}
    </span>
  );
}

const SETTING_TEXT = {
  animation: { full: 'Full animation', reduced: 'Reduced animation', none: 'No animation' },
  buttonSize: { large: 'Large buttons', xlarge: 'Extra large buttons' },
  theme: { calm: 'Calm theme', 'high-contrast': 'High contrast' },
};

export function SensoryBadges({ settings }) {
  return (
    <ul className="t-badges" aria-label="Sensory profile">
      <li>{settings.sound ? 'Sound on' : 'Sound off'}</li>
      <li>{SETTING_TEXT.animation[settings.animation]}</li>
      <li>{SETTING_TEXT.buttonSize[settings.buttonSize]}</li>
      <li>{SETTING_TEXT.theme[settings.theme]}</li>
    </ul>
  );
}
