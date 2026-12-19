// Fake replies in the shape of shared/API.md (section 3), with made-up names.
// Used only while an endpoint is not merged yet (the server answers 404).

const DAY = 24 * 60 * 60 * 1000;
const ago = (days, hours = 0) => new Date(Date.now() - days * DAY - hours * 3600 * 1000).toISOString();

const TITLES = { 'count-apples': 'Count the apples', 'letter-match': 'Match the letter', 'colour-match': 'Match the colours' };
const attempt = (id, activityId, score, stars, seconds, createdAt) =>
  ({ id, activityId, activityTitle: TITLES[activityId], score, stars, durationMs: seconds * 1000, createdAt });

export const mockAttempts = {
  2: [
    attempt('a1', 'count-apples', 80, 2, 45.2, ago(0, 2)),
    attempt('a2', 'letter-match', 100, 3, 38.1, ago(1, 3)),
    attempt('a3', 'colour-match', 90, 3, 29.5, ago(2, 1)),
    attempt('a4', 'count-apples', 60, 2, 52.0, ago(3, 4)),
  ],
  3: [
    attempt('b1', 'letter-match', 40, 1, 70.3, ago(1, 1)),
    attempt('b2', 'count-apples', 50, 1, 61.0, ago(2, 5)),
    attempt('b3', 'letter-match', 60, 2, 55.8, ago(4, 2)),
  ],
  4: [
    attempt('c1', 'colour-match', 90, 3, 31.4, ago(5, 2)),
    attempt('c2', 'count-apples', 70, 2, 48.9, ago(6, 1)),
  ],
  5: [],
};

const child = (id, name, avatar) => {
  const list = mockAttempts[id];
  return {
    id, name, avatar,
    totalStars: list.reduce((s, a) => s + a.stars, 0),
    attemptCount: list.length,
    lastActive: list[0]?.createdAt ?? null,
  };
};

export const mockChildren = [
  child(2, 'Adam', 'cat'),
  child(3, 'Mei', 'star'),
  child(4, 'Ravi', 'fish'),
  child(5, 'Sofia', 'sun'),
];

export const mockSettings = {
  2: { sound: true, animation: 'full', buttonSize: 'large', theme: 'calm' },
  3: { sound: false, animation: 'reduced', buttonSize: 'xlarge', theme: 'high-contrast' },
  4: { sound: true, animation: 'none', buttonSize: 'large', theme: 'calm' },
  5: { sound: true, animation: 'reduced', buttonSize: 'large', theme: 'calm' },
};

// GET /api/activities
export const mockActivities = [
  { id: 'count-apples', category: 'numeracy', title: 'Count the apples' },
  { id: 'letter-match', category: 'literacy', title: 'Match the letter' },
  { id: 'colour-match', category: 'cognitive', title: 'Match the colours' },
];
