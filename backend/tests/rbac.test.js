// QA5 Security evidence: role-based access control (AD5).
// Run with: cd backend && npm test
import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import { setupDatabase } from '../src/config/setup.js';

// The repositories prepare their SQL when imported, so the tables must exist first.
setupDatabase();
const { default: app } = await import('../src/app.js');

let teacher;
let child;

const attempt = (over = {}) => ({
  id: randomUUID(), activityId: 'count-apples', score: 80, stars: 2,
  durationMs: 45200, createdAt: new Date().toISOString(), ...over,
});

beforeAll(async () => {
  teacher = (await request(app).post('/api/auth/staff-login')
    .send({ username: 'teacher1', password: 'teacher123' })).body.token;
  child = (await request(app).post('/api/auth/child-login')
    .send({ childId: 2, pin: '1234' })).body.token;
});

const as = (token) => ({ Authorization: `Bearer ${token}` });

const TEACHER_ONLY = [
  ['GET', '/api/children'],
  ['GET', '/api/children/2/attempts'],
  ['PUT', '/api/children/2/settings'],
  ['GET', '/api/reports/attempts.csv'],
];

function call(method, path, token) {
  const req = request(app)[method.toLowerCase()](path);
  if (token) req.set(as(token));
  return method === 'PUT'
    ? req.send({ sound: false, animation: 'reduced', buttonSize: 'xlarge', theme: 'high-contrast' })
    : req;
}

describe('Teacher-only endpoints', () => {
  it.each(TEACHER_ONLY)('%s %s → 401 with no token', async (method, path) => {
    expect((await call(method, path)).status).toBe(401);
  });

  it.each(TEACHER_ONLY)('%s %s → 403 with a child token', async (method, path) => {
    const res = await call(method, path, child);
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: 'Forbidden' });
  });

  it.each(TEACHER_ONLY)('%s %s → 200 with a teacher token', async (method, path) => {
    expect((await call(method, path, teacher)).status).toBe(200);
  });
});

describe('Tokens', () => {
  it('a forged token (wrong secret) → 401', async () => {
    const fake = jwt.sign({ userId: 1, role: 'teacher' }, 'not-the-real-secret');
    expect((await call('GET', '/api/children', fake)).status).toBe(401);
  });

  it('an expired token → 401', async () => {
    const old = jwt.sign({ userId: 1, role: 'teacher' }, 'test-only-secret', { expiresIn: -10 });
    expect((await call('GET', '/api/children', old)).status).toBe(401);
  });

  it('a wrong PIN → 401', async () => {
    const res = await request(app).post('/api/auth/child-login').send({ childId: 2, pin: '0000' });
    expect(res.status).toBe(401);
  });
});

describe('Child-only endpoints', () => {
  it('a teacher cannot post attempts → 403', async () => {
    const res = await request(app).post('/api/attempts/batch').set(as(teacher)).send([attempt()]);
    expect(res.status).toBe(403);
  });

  it('a teacher cannot read /api/me/rewards → 403', async () => {
    expect((await request(app).get('/api/me/rewards').set(as(teacher))).status).toBe(403);
  });

  it('a child cannot save attempts for another child (childId comes from the token)', async () => {
    const a = attempt({ childId: 3 });          // tries to write into Mei's record
    await request(app).post('/api/attempts/batch').set(as(child)).send([a]).expect(200);
    const adam = await request(app).get('/api/children/2/attempts').set(as(teacher));
    const mei = await request(app).get('/api/children/3/attempts').set(as(teacher));
    expect(adam.body.map((x) => x.id)).toContain(a.id);
    expect(mei.body.map((x) => x.id)).not.toContain(a.id);
  });
});

describe('Teacher endpoints return the contract shapes', () => {
  it('GET /api/children includes stats and settings, never the hash', async () => {
    const res = await request(app).get('/api/children').set(as(teacher)).expect(200);
    const adam = res.body.find((c) => c.id === 2);
    expect(adam).toMatchObject({ name: 'Adam', avatar: 'cat' });
    expect(adam.settings).toHaveProperty('theme');
    expect(adam).not.toHaveProperty('secret_hash');
    expect(res.body.find((c) => c.id === 4).lastActive).toBeNull();
  });

  it('PUT settings rejects a bad value → 400 and unknown child → 404', async () => {
    const bad = { sound: true, animation: 'wild', buttonSize: 'large', theme: 'calm' };
    expect((await request(app).put('/api/children/2/settings').set(as(teacher)).send(bad)).status).toBe(400);
    expect((await call('PUT', '/api/children/99/settings', teacher)).status).toBe(404);
    expect((await call('PUT', '/api/children/1/settings', teacher)).status).toBe(404); // id 1 is the teacher
  });

  it('new settings reach the child at the next login', async () => {
    await call('PUT', '/api/children/3/settings', teacher).expect(200);
    const login = await request(app).post('/api/auth/child-login').send({ childId: 3, pin: '1234' });
    expect(login.body.user.settings).toEqual(
      { sound: false, animation: 'reduced', buttonSize: 'xlarge', theme: 'high-contrast' });
  });

  it('uploading the same attempt twice does not count stars twice', async () => {
    const a = attempt({ score: 100, stars: 3 });
    const first = await request(app).post('/api/attempts/batch').set(as(child)).send([a]);
    const again = await request(app).post('/api/attempts/batch').set(as(child)).send([a]);
    expect(again.body.duplicates).toEqual([a.id]);
    expect(again.body.totalStars).toBe(first.body.totalStars);
  });

  it('CSV export has the contract header', async () => {
    const res = await request(app).get('/api/reports/attempts.csv').set(as(teacher)).expect(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.text.split('\n')[0]).toBe('child,activity,score,stars,durationSeconds,date');
  });

  it('GET /api/activities works for both roles', async () => {
    expect((await request(app).get('/api/activities').set(as(child))).body).toHaveLength(3);
    expect((await request(app).get('/api/activities').set(as(teacher))).status).toBe(200);
  });
});
