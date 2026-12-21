function Art({ children }) {
  return (
    <svg className="activity-art" viewBox="0 0 80 80" aria-hidden="true">
      {children}
    </svg>
  );
}

function Apples() {
  return (
    <Art>
      <path className="art-leaf" d="M42 16c8-10 20-9 22-4-8 1-16 7-18 14" />
      <path className="art-stem" d="M40 22v10" />
      <circle className="art-apple" cx="40" cy="48" r="22" />
      <path className="art-shine" d="M30 40c2 8 2 14 0 20" />
    </Art>
  );
}

function Letter() {
  return (
    <Art>
      <rect className="art-card" x="12" y="10" width="56" height="60" rx="14" />
      <text className="art-letter" x="40" y="54" textAnchor="middle">A</text>
    </Art>
  );
}

function Colours() {
  return (
    <Art>
      <circle className="art-red" cx="30" cy="44" r="16" />
      <circle className="art-green" cx="50" cy="32" r="16" />
      <circle className="art-yellow" cx="52" cy="54" r="16" />
    </Art>
  );
}

function Shapes() {
  return (
    <Art>
      <circle className="art-green" cx="26" cy="32" r="12" />
      <rect className="art-yellow" x="40" y="18" width="24" height="24" rx="4" />
      <path className="art-red" d="M22 68 L40 46 L58 68Z" />
    </Art>
  );
}

const NAMED = { apples: Apples, letter: Letter, colours: Colours, shapes: Shapes };

export default function ActivityIcon({ icon }) {
  if (typeof icon === 'function') {
    const Drawn = icon;
    return <Drawn />;
  }
  const Named = NAMED[icon] ?? Shapes;
  return <Named />;
}
