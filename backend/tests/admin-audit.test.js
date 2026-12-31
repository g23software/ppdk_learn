// Security evidence for the report (8.1, 8.2): admin role, class boundaries, audit log.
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

let admin, teacher1, teacher2, child;
beforeAll(async () => {
  admin = await staff('admin1', 'admin123');
  teacher1 = await staff('teacher1', 'teacher123');
  teacher2 = await staff('teacher2', 'teacher234');
  child = await kid(2);
});

const audit = async (event) =>
  (await request(app).get(`/api/admin/audit?event=${event}`).set(as(admin)).expect(200)).body;

describe('A teacher sees only the children of their class (8.2)', () => {
  it('GET /api/children lists only their own class', async () => {
    const one = (await request(app).get('/api/children').set(as(teacher1)).expect(200)).body.map((c) => c.name);
    const two = (await request(app).get('/api/children').set(as(teacher2)).expect(200)).body.map((c) => c.name);
    expect(one).toEqual(['Adam', 'Mei', 'Ravi']);
    expect(two).toEqual(['Lina']);
  });

  it('another class\'s child → 403 for attempts and settings', async () => {
    expect((await request(app).get('/api/children/2/attempts').set(as(teacher2))).status).toBe(403);
    const res = await request(app).put('/api/children/2/settings').set(as(teacher2))
      .send({ sound: false, animation: 'none', buttonSize: 'large', theme: 'calm' });
    expect(res.status).toBe(403);
    expect(res.body.error).toBe('This child is not in your class');
  });

  it('the CSV export only holds the teacher\'s own class', async () => {
    const csv = (await request(app).get('/api/reports/attempts.csv').set(as(teacher2)).expect(200)).text;
    expect(csv).not.toMatch(/^Adam,/m);
  });

  it('an admin sees every child', async () => {
    const all = (await request(app).get('/api/children').set(as(admin)).expect(200)).body;
    expect(all.map((c) => c.name)).toEqual(expect.arrayContaining(['Adam', 'Lina']));
  });
});

describe('Admin-only endpoints', () => {
  const ADMIN_ONLY = ['/api/admin/users', '/api/admin/audit'];

  it.each(ADMIN_ONLY)('GET %s → 403 for a teacher and a child, 200 for the admin', async (path) => {
    expect((await request(app).get(path).set(as(teacher1))).status).toBe(403);
    expect((await request(app).get(path).set(as(child))).status).toBe(403);
    expect((await request(app).get(path).set(as(admin))).status).toBe(200);
  });

  it('never returns a password or PIN hash', async () => {
    const list = (await request(app).get('/api/admin/users').set(as(admin))).body;
    expect(list.every((u) => !('secret_hash' in u))).toBe(true);
  });

  it('creates a child in a class; the child can log in with the new PIN', async () => {
    const res = await request(app).post('/api/admin/users').set(as(admin))
      .send({ role: 'child', name: 'Siti', avatar: 'cat', pin: '4321', teacherId: 6 }).expect(201);
    expect(res.body).toMatchObject({ name: 'Siti', role: 'child', teacherId: 6 });
    const login = await request(app).post('/api/auth/child-login').send({ childId: res.body.id, pin: '4321' });
    expect(login.status).toBe(200);
  });

  it('rejects bad input', async () => {
    const post = (body) => request(app).post('/api/admin/users').set(as(admin)).send(body);
    expect((await post({ role: 'child', name: 'X', avatar: 'cat', pin: '12', teacherId: 1 })).status).toBe(400);
    expect((await post({ role: 'child', name: 'X', avatar: 'cat', pin: '1234', teacherId: 2 })).status).toBe(400); // 2 is a child
    expect((await post({ role: 'teacher', name: 'X', username: 'teacher1', password: 'longenough' })).status).toBe(409);
    expect((await post({ role: 'admin', name: 'X' })).status).toBe(400);
  });

  it('moves a child to another class', async () => {
    await request(app).patch('/api/admin/users/4').set(as(admin)).send({ teacherId: 6 }).expect(200);
    const two = (await request(app).get('/api/children').set(as(teacher2))).body.map((c) => c.name);
    expect(two).toContain('Ravi');
    await request(app).patch('/api/admin/users/4').set(as(admin)).send({ teacherId: 1 }).expect(200);
  });
});

describe('Content management (F8): teachers and admins', () => {
  it('a teacher switches an activity off: gone for children, still listed for staff', async () => {
    await request(app).patch('/api/activities/match-emotion').set(as(teacher1)).send({ enabled: false }).expect(200);
    const forChild = (await request(app).get('/api/activities').set(as(child))).body.map((a) => a.id);
    const forTeacher = (await request(app).get('/api/activities').set(as(teacher1))).body;
    expect(forChild).not.toContain('match-emotion');
    expect(forTeacher.find((a) => a.id === 'match-emotion').enabled).toBe(false);
    await request(app).patch('/api/activities/match-emotion').set(as(admin)).send({ enabled: true }).expect(200);
  });

  it('renames an activity and audits it; the skill area cannot be changed', async () => {
    const ok = await request(app).patch('/api/activities/count-apples').set(as(admin)).send({ title: 'Count apples' });
    expect(ok.body.title).toBe('Count apples');
    const moved = await request(app).patch('/api/activities/count-apples').set(as(teacher1)).send({ category: 'literacy' });
    expect(moved.status).toBe(400);
    expect((await request(app).get('/api/activities').set(as(teacher1))).body.find((a) => a.id === 'count-apples').category).toBe('numeracy');
    expect((await audit('activity.updated'))[0].detail).toContain('title: Count the apples → Count apples');
  });

  it('a child cannot change content', async () => {
    expect((await request(app).patch('/api/activities/count-apples').set(as(child)).send({ title: 'Mine' })).status).toBe(403);
  });
});

describe('Audit log (8.1: "denied and audited")', () => {
  it('a child calling a teacher endpoint is refused and the refusal is logged', async () => {
    expect((await request(app).get('/api/children').set(as(child))).status).toBe(403);
    const entry = (await audit('access.denied')).find((e) => e.detail.startsWith('GET /api/children'));
    expect(entry).toMatchObject({ userId: 2, role: 'child', userName: 'Adam' });
  });

  it('logs failed and successful logins', async () => {
    await request(app).post('/api/auth/staff-login').send({ username: 'teacher1', password: 'wrong' }).expect(401);
    expect((await audit('login.failed')).some((e) => e.detail.includes('teacher1'))).toBe(true);
    expect((await audit('login.success')).length).toBeGreaterThan(0);
  });

  it('logs settings changes with who made them', async () => {
    await request(app).put('/api/children/3/settings').set(as(teacher1))
      .send({ sound: true, animation: 'full', buttonSize: 'large', theme: 'calm' }).expect(200);
    const entry = (await audit('settings.updated'))[0];
    expect(entry).toMatchObject({ userId: 1, role: 'teacher' });
    expect(entry.detail).toContain('Mei');
  });
});
