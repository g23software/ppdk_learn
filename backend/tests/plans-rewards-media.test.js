// F5 (assign + difficulty), teacher rewards, and F8 (activity pictures and audio).
// Run with: cd backend && npm test
import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { setupDatabase } from '../src/config/setup.js';

setupDatabase();
const { default: app } = await import('../src/app.js');

const as = (token) => ({ Authorization: `Bearer ${token}` });
const staff = async (username, password) =>
  (await request(app).post('/api/auth/staff-login').send({ username, password })).body.token;
const kid = async (childId) =>
  (await request(app).post('/api/auth/child-login').send({ childId, pin: '1234' })).body.token;

// Smallest valid PNG (1x1) and a few bytes standing in for an MP3.
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const MP3 = Buffer.from('ID3\u0003\u0000\u0000\u0000\u0000\u0000\u0000test');

let admin, teacher1, teacher2, adam, mei;
beforeAll(async () => {
  admin = await staff('admin1', 'admin123');
  teacher1 = await staff('teacher1', 'teacher123');
  teacher2 = await staff('teacher2', 'teacher234');
  adam = await kid(2);
  mei = await kid(3);
});

const childActivities = async (token) =>
  (await request(app).get('/api/activities').set(as(token)).expect(200)).body;
const audit = async (event) =>
  (await request(app).get(`/api/admin/audit?event=${event}`).set(as(admin)).expect(200)).body;

describe('F5: the teacher assigns activities and sets difficulty', () => {
  it('a new child gets every activity at normal difficulty', async () => {
    const plan = (await request(app).get('/api/children/3/plan').set(as(teacher1)).expect(200)).body;
    expect(plan.activities).toHaveLength(4);
    expect(plan.activities.every((a) => a.assigned && a.difficulty === 'normal')).toBe(true);
    expect((await childActivities(mei)).map((a) => a.difficulty)).toEqual(['normal', 'normal', 'normal', 'normal']);
  });

  it('an unassigned activity disappears for that child only, and difficulty reaches the tablet', async () => {
    const res = await request(app).put('/api/children/2/plan').set(as(teacher1)).send({
      activities: [
        { id: 'letter-match', assigned: false, difficulty: 'normal' },
        { id: 'count-apples', assigned: true, difficulty: 'easy' },
      ],
    }).expect(200);
    expect(res.body.activities.find((a) => a.id === 'letter-match').assigned).toBe(false);

    const forAdam = await childActivities(adam);
    expect(forAdam.map((a) => a.id)).not.toContain('letter-match');
    expect(forAdam.find((a) => a.id === 'count-apples').difficulty).toBe('easy');
    expect((await childActivities(mei)).map((a) => a.id)).toContain('letter-match');
    expect((await audit('plan.updated'))[0].detail).toContain('letter-match off');
  });

  it('rejects an unknown activity or difficulty, and another class\'s child', async () => {
    const bad = await request(app).put('/api/children/2/plan').set(as(teacher1))
      .send({ activities: [{ id: 'nope', assigned: true, difficulty: 'extreme' }] });
    expect(bad.status).toBe(400);
    expect(bad.body.details).toHaveLength(2);
    expect((await request(app).get('/api/children/2/plan').set(as(teacher2))).status).toBe(403);
    expect((await request(app).get('/api/children/2/plan').set(as(adam))).status).toBe(403);
  });
});

describe('Teacher rewards: bonus stars', () => {
  it('a bonus adds to the child\'s own total and the class list', async () => {
    const before = (await request(app).get('/api/me/rewards').set(as(mei)).expect(200)).body.totalStars;
    const res = await request(app).post('/api/children/3/rewards').set(as(teacher1))
      .send({ stars: 3, reason: 'Helped a friend' }).expect(201);
    expect(res.body.bonusStars).toBe(3);
    expect(res.body.bonuses[0]).toMatchObject({ stars: 3, reason: 'Helped a friend', givenBy: 'Cikgu Test' });
    expect((await request(app).get('/api/me/rewards').set(as(mei))).body.totalStars).toBe(before + 3);
    const list = (await request(app).get('/api/children').set(as(teacher1))).body;
    expect(list.find((c) => c.id === 3).totalStars).toBe(before + 3);
    expect((await audit('reward.given'))[0].detail).toContain('+3 stars');
  });

  it('rejects 0 or 6 stars, an empty reason, and another class', async () => {
    for (const body of [{ stars: 0, reason: 'x' }, { stars: 6, reason: 'x' }, { stars: 2, reason: '  ' }]) {
      expect((await request(app).post('/api/children/3/rewards').set(as(teacher1)).send(body)).status).toBe(400);
    }
    expect((await request(app).post('/api/children/3/rewards').set(as(teacher2)).send({ stars: 1, reason: 'x' })).status).toBe(403);
  });
});

describe('F8: the admin uploads activity pictures and audio', () => {
  it('an uploaded picture and clip are served and linked in the activity list', async () => {
    const img = await request(app).put('/api/admin/activities/count-apples/media/image').set(as(admin))
      .set('Content-Type', 'image/png').send(PNG).expect(200);
    expect(img.body.url).toMatch(/^\/api\/media\/count-apples\/image\?v=/);
    await request(app).put('/api/admin/activities/count-apples/media/audio').set(as(admin))
      .set('Content-Type', 'audio/mpeg').send(MP3).expect(200);

    const file = await request(app).get(img.body.url).expect(200);
    expect(file.headers['content-type']).toBe('image/png');
    expect(file.headers['x-content-type-options']).toBe('nosniff');
    expect(Buffer.compare(file.body, PNG)).toBe(0);

    const apples = (await childActivities(mei)).find((a) => a.id === 'count-apples');
    expect(apples.imageUrl).toBe(img.body.url);
    expect(apples.audioUrl).toMatch(/\/audio\?v=/);
    expect((await audit('admin.media.updated'))[0].detail).toContain('audio uploaded');
  });

  it('refuses SVG, a file that is too big, a teacher, and an unknown activity', async () => {
    const svg = await request(app).put('/api/admin/activities/count-apples/media/image').set(as(admin))
      .set('Content-Type', 'image/svg+xml').send(Buffer.from('<svg/>'));
    expect(svg.status).toBe(415);
    const big = await request(app).put('/api/admin/activities/count-apples/media/image').set(as(admin))
      .set('Content-Type', 'image/png').send(Buffer.alloc(1024 * 1024 + 1));
    expect(big.status).toBe(413);
    expect((await request(app).put('/api/admin/activities/count-apples/media/image').set(as(teacher1))
      .set('Content-Type', 'image/png').send(PNG)).status).toBe(403);
    expect((await request(app).put('/api/admin/activities/nope/media/image').set(as(admin))
      .set('Content-Type', 'image/png').send(PNG)).status).toBe(404);
  });

  it('a removed picture is gone from the list and the server', async () => {
    await request(app).delete('/api/admin/activities/count-apples/media/image').set(as(admin)).expect(204);
    expect((await childActivities(mei)).find((a) => a.id === 'count-apples').imageUrl).toBeNull();
    expect((await request(app).get('/api/media/count-apples/image')).status).toBe(404);
  });
});
