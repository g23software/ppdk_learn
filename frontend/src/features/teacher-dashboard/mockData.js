// Fake replies copied from shared/API.md (section 3).
// Used only while an endpoint is not merged yet (the server answers 404).

export const mockChildren = [
  { id: 2, name: 'Adam', avatar: 'cat', totalStars: 14, attemptCount: 7, lastActive: '2026-12-14T09:30:00.000Z' },
  { id: 3, name: 'Mei', avatar: 'star', totalStars: 9, attemptCount: 5, lastActive: '2026-12-15T10:05:00.000Z' },
  { id: 4, name: 'Ravi', avatar: 'fish', totalStars: 0, attemptCount: 0, lastActive: null },
];

export const mockAttempts = {
  2: [
    { id: 'a1', activityId: 'count-apples', activityTitle: 'Count the apples', score: 80, stars: 2, durationMs: 45200, createdAt: '2026-12-14T09:30:00.000Z' },
    { id: 'a2', activityId: 'letter-match', activityTitle: 'Match the letter', score: 100, stars: 3, durationMs: 38100, createdAt: '2026-12-14T09:20:00.000Z' },
    { id: 'a3', activityId: 'colour-match', activityTitle: 'Match the colours', score: 50, stars: 1, durationMs: 61000, createdAt: '2026-12-13T11:02:00.000Z' },
  ],
  3: [
    { id: 'b1', activityId: 'colour-match', activityTitle: 'Match the colours', score: 90, stars: 3, durationMs: 29800, createdAt: '2026-12-15T10:05:00.000Z' },
    { id: 'b2', activityId: 'count-apples', activityTitle: 'Count the apples', score: 60, stars: 2, durationMs: 52300, createdAt: '2026-12-15T09:50:00.000Z' },
  ],
  4: [],
};

export const mockSettings = {
  2: { sound: true, animation: 'full', buttonSize: 'large', theme: 'calm' },
  3: { sound: false, animation: 'reduced', buttonSize: 'xlarge', theme: 'high-contrast' },
  4: { sound: true, animation: 'none', buttonSize: 'large', theme: 'calm' },
};
