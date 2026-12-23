function Frame({ children }) {
  return (
    <svg className="avatar-svg" viewBox="0 0 80 80" aria-hidden="true">
      {children}
    </svg>
  );
}

function Cat() {
  return (
    <Frame>
      <path d="M18 36 L24 16 L36 30 L44 30 L56 16 L62 36 C68 40 70 50 66 60 C60 72 20 72 14 60 C10 50 12 40 18 36Z" />
      <circle cx="32" cy="46" r="3.2" className="avatar-mark" />
      <circle cx="48" cy="46" r="3.2" className="avatar-mark" />
      <path d="M40 50 v6 M34 58 h12" className="avatar-mark" />
    </Frame>
  );
}

function Star() {
  return (
    <Frame>
      <path d="M40 10 L48 30 L70 32 L53 46 L58 68 L40 56 L22 68 L27 46 L10 32 L32 30Z" />
    </Frame>
  );
}

function Rocket() {
  return (
    <Frame>
      <path d="M40 6 C54 18 56 36 52 56 H28 C24 36 26 18 40 6Z" />
      <path d="M28 40 L14 60 V66 L30 56Z M52 40 L66 60 V66 L50 56Z M32 60 L40 76 L48 60Z" />
      <circle cx="40" cy="32" r="7" className="avatar-mark" />
    </Frame>
  );
}

function Friend() {
  return (
    <Frame>
      <circle cx="40" cy="40" r="26" />
      <circle cx="31" cy="36" r="3.2" className="avatar-mark" />
      <circle cx="49" cy="36" r="3.2" className="avatar-mark" />
      <path d="M30 50 Q40 60 50 50" className="avatar-mark" />
    </Frame>
  );
}

const SHAPES = { cat: Cat, star: Star, car: Rocket, friend: Friend };

export default function Avatar({ avatar }) {
  const Shape = SHAPES[avatar] || Friend;
  return <Shape />;
}