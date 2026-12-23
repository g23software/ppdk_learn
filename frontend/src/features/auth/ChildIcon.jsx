const PATHS = {
  speaker: 'M4 10h4l5-4v12l-5-4H4zM16 9a4 4 0 0 1 0 6',
  back: 'M15 6l-6 6 6 6',
  delete: 'M8 6h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8l-5-6 5-6zM11 10l5 4M16 10l-5 4',
  clear: 'M6 7h12M9 7V5h6v2M8 7l1 13h6l1-13',
  check: 'M5 12l5 5 9-10',
  retry: 'M20 12a8 8 0 1 1-2.2-5.5M20 4v5h-5',
  logout: 'M10 7V5a2 2 0 0 1 2-2h7v18h-7a2 2 0 0 1-2-2v-2M14 12H3M6 9l-3 3 3 3',
};

export default function ChildIcon({ name }) {
  return (
    <svg className="child-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
