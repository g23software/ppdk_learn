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
