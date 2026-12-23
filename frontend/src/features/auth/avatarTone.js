// Avatar keys come from the users.avatar column (seed data: cat, star, car).
const KNOWN = new Set(['cat', 'star', 'car']);

export function avatarTone(avatar) {
  return KNOWN.has(avatar) ? avatar : 'friend';
}

export function avatarLabel(avatar) {
  if (avatar === 'cat') return 'cat';
  if (avatar === 'star') return 'star';
  if (avatar === 'car') return 'rocket';
  return 'picture';
}