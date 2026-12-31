import { useId, useState } from 'react';
import ChildPicture from '../auth/Avatar.jsx';
import { avatarTone } from '../auth/avatarTone.js';
import { Icon } from './Icon.jsx';

// Small shared pieces for the teacher pages.

// The child's own picture and colours, as on the child login screen.
export function Avatar({ child, size = 36 }) {
  const tone = avatarTone(child.avatar);
  return (
    <span className={`t-avatar t-avatar-${tone}`} aria-hidden="true" style={{ width: size, height: size }}>
      <ChildPicture avatar={child.avatar} />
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

const CATEGORY_LABELS = { numeracy: 'Numeracy', literacy: 'Literacy', cognitive: 'Cognitive', 'living-skills': 'Living skills', communication: 'Communication', social: 'Social' };

// Colour follows the activity category, never its rank.
export function CategoryTag({ category }) {
  // Only these four have their own colour (validated palette); the rest use the neutral one.
  const coloured = ['numeracy', 'literacy', 'cognitive', 'living-skills'].includes(category);
  return (
    <span className={`t-cat t-cat-${coloured ? category : 'other'}`}>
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

// Badges a child has earned, with the same icons as the child rewards screen.
export function BadgeList({ badges }) {
  if (badges.length === 0) return <p className="t-muted t-small">No badges yet.</p>;
  return (
    <ul className="t-reward-badges" aria-label="Badges">
      {badges.map((b) => (
        <li key={b.id}><span aria-hidden="true">{b.icon}</span> {b.label}</li>
      ))}
    </ul>
  );
}

// A "?" button that explains something. Shows on hover, on keyboard focus and on tap; Escape hides it.
export function InfoTip({ label, children }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span className="t-info" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" className="t-info-btn" aria-label={label} aria-describedby={open ? id : undefined}
        aria-expanded={open} onClick={() => setOpen((o) => !o)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}>
        <Icon name="help" size={18} />
      </button>
      {open && <span id={id} role="tooltip" className="t-info-pop">{children}</span>}
    </span>
  );
}
