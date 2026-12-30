// Activity list for the child home screen.
//
// This screen talks only to the plug-in registry (Member 3). It never imports
// an activity component. The registry file is not in the repo yet, so the
// three prototype activities below stand in until it appears.
//
// Member 3 provides frontend/src/activities/core/registry.js:
//   export function listActivities()  -> array of modules
//   export function getActivity(id)   -> one module, or undefined
// Each module: { id, category, title, icon, component }
//   id        string, same id as GET /api/activities (e.g. "count-apples")
//   category  "numeracy" | "literacy" | "cognitive" | ...
//   title     short name shown on the tile
//   icon      string key ("apples", "letter", "colours", "shapes")
//             or a React component. Optional; a known id/category still
//             gets a picture.
//   component the player. Home does not render it.
//
// When that file exists, listActivities() replaces the temporary list on the
// next frontend build. No edit in this folder is required.
//
// Player route for a chosen tile (Member 3 mounts this in App.jsx):
//   /child/play/:activityId
// The player should load the module with getActivity(activityId).

import { childAuthHeaders } from '../auth/authApi.js';

const MAX_TILES = 4;

const registryLoaders = import.meta.glob('../../activities/core/registry.js');

const ICON_BY_ID = {
  'count-apples': 'apples',
  'letter-match': 'letter',
  'colour-match': 'colours',
  'match-emotion': 'shapes',
};

const ICON_BY_CATEGORY = {
  numeracy: 'apples',
  literacy: 'letter',
  cognitive: 'colours',
};

// Same ids and titles as GET /api/activities (shared/API.md) and the seed data.
export const MOCK_ACTIVITIES = [
  { id: 'count-apples', category: 'numeracy', title: 'Count the apples', icon: 'apples' },
  { id: 'letter-match', category: 'literacy', title: 'Match the letter', icon: 'letter' },
  { id: 'colour-match', category: 'cognitive', title: 'Match the colours', icon: 'colours' },
  { id: 'match-emotion', category: 'cognitive', title: 'Match the Emotion', icon: 'shapes' },
];

export function activityPlayPath(activityId) {
  return `/child/play/${encodeURIComponent(activityId)}`;
}

function resolveIcon(raw) {
  if (typeof raw.icon === 'function') return raw.icon;
  if (typeof raw.icon === 'string' && raw.icon.trim()) return raw.icon.trim();
  return ICON_BY_ID[raw.id] ?? ICON_BY_CATEGORY[raw.category] ?? 'shapes';
}

export function normalizeActivity(raw) {
  if (!raw || typeof raw.id !== 'string' || raw.id.trim() === '') return null;
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  return {
    id: raw.id.trim(),
    category: typeof raw.category === 'string' ? raw.category : '',
    title: title || 'Activity',
    icon: resolveIcon(raw),
  };
}

function takeActivities(list) {
  return list.map(normalizeActivity).filter(Boolean).slice(0, MAX_TILES);
}

// The admin can switch activities off and rename them (GET /api/activities only
// returns the switched-on ones to a child). Offline, or if the call fails, the
// tablet keeps showing every registry activity: lessons never stop for the network.
async function applyServerList(list) {
  try {
    const res = await fetch('/api/activities', { headers: childAuthHeaders() });
    if (!res.ok) return list;
    const server = new Map((await res.json()).map((a) => [a.id, a]));
    return list
      .filter((a) => server.has(a.id))
      .map((a) => ({ ...a, title: server.get(a.id).title ?? a.title }));
  } catch {
    return list;
  }
}

export async function loadHomeActivities() {
  const load = registryLoaders['../../activities/core/registry.js'];
  if (!load) {
    return { activities: takeActivities(MOCK_ACTIVITIES), source: 'mock' };
  }
  const registry = await load();
  if (typeof registry.listActivities !== 'function') {
    throw new Error('Activity registry has no listActivities()');
  }
  const listed = await registry.listActivities();
  if (!Array.isArray(listed)) {
    throw new Error('listActivities() must return an array');
  }
  return { activities: takeActivities(await applyServerList(listed)), source: 'registry' };
}
