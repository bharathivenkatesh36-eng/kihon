import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { app } from '../server';
import { authStore } from '../src/routes/auth';

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) throw new Error('TEST_DATABASE_URL is required for integration tests.');
const database = (url?: string) => url && new URL(url).pathname;
if (database(testUrl) === database(process.env.DATABASE_URL)) throw new Error('Refusing to run tests against DATABASE_URL.');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: testUrl }) });
beforeAll(async () => {
  await prisma.$connect();
  await prisma.placementAttempt.deleteMany();
  await prisma.session.deleteMany();
  await prisma.learnerProfile.deleteMany();
  await prisma.user.deleteMany();
});

beforeEach(async () => {
  await authStore.resetAll();
  await prisma.placementAttempt.deleteMany();
  await prisma.session.deleteMany();
  await prisma.learnerProfile.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('authentication and onboarding API', () => {
  it('registers a user, hashes the password and sets an HttpOnly session cookie', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Test Learner',
      email: 'TEST@example.com',
      password: 'a-strong-test-password',
      targetLevel: 'N4',
      dailyMinutesGoal: 30,
    });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe('test@example.com');
    expect(response.body.user.targetLevel).toBe('N4');
    expect(response.body.user.passwordHash).toBeUndefined();

    const cookie = response.headers['set-cookie']?.[0] ?? '';
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');

    const stored = await prisma.user.findUnique({ where: { email: 'test@example.com' } });
    expect(stored?.passwordHash).not.toBe('a-strong-test-password');
    expect(stored?.passwordHash).toMatch(/^\$argon2id\$/);
  });

  it('rejects duplicate registration and weak passwords', async () => {
    const payload = { name: 'Test Learner', email: 'same@example.com', password: 'a-strong-test-password' };
    expect((await request(app).post('/api/auth/register').send(payload)).status).toBe(201);
    expect((await request(app).post('/api/auth/register').send(payload)).status).toBe(409);
    expect((await request(app).post('/api/auth/register').send({ ...payload, email: 'weak@example.com', password: 'short' })).status).toBe(400);
  });

  it('logs in, restores the session and revokes it on logout', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Test Learner',
      email: 'learner@example.com',
      password: 'a-strong-test-password',
      targetLevel: 'N5',
      dailyMinutesGoal: 15,
    });

    const login = await request(app).post('/api/auth/login').send({
      email: 'LEARNER@example.com',
      password: 'a-strong-test-password',
    });
    expect(login.status).toBe(200);

    const cookie = login.headers['set-cookie']?.[0];
    expect(cookie).toBeTruthy();

    const me = await request(app).get('/api/auth/me').set('Cookie', cookie);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('learner@example.com');

    const logout = await request(app).post('/api/auth/logout').set('Cookie', cookie);
    expect(logout.status).toBe(204);

    expect((await request(app).get('/api/auth/me').set('Cookie', cookie)).status).toBe(401);
  });

  it('does not reveal whether an email exists on failed login', async () => {
    const missing = await request(app).post('/api/auth/login').send({ email: 'none@example.com', password: 'bad-password' });
    expect(missing.status).toBe(401);
    expect(missing.body.error).toBe('Email or password is incorrect.');
  });

  it('persists onboarding and evaluates all five placement answers', async () => {
    const register = await request(app).post('/api/auth/register').send({
      name: 'Placement Learner',
      email: 'placement@example.com',
      password: 'a-strong-test-password',
      targetLevel: 'N5',
      dailyMinutesGoal: 15,
    });
    const cookie = register.headers['set-cookie']?.[0];

    const questions = await request(app).get('/api/onboarding/placement').set('Cookie', cookie);
    expect(questions.status).toBe(200);
    expect(questions.body.questions).toHaveLength(5);
    expect(questions.body.questions[0].answer).toBeUndefined();

    const placement = await request(app).post('/api/onboarding/placement').set('Cookie', cookie).send({
      answers: [
        { questionId: 'p1', choiceId: 'a' },
        { questionId: 'p2', choiceId: 'b' },
        { questionId: 'p3', choiceId: 'b' },
        { questionId: 'p4', choiceId: 'a' },
        { questionId: 'p5', choiceId: 'a' },
      ],
    });
    expect(placement.status).toBe(200);
    expect(placement.body.score).toBe(5);
    expect(placement.body.recommendedLevel).toBe('N4');

    const completed = await request(app).post('/api/onboarding/complete').set('Cookie', cookie).send({
      targetLevel: 'N3',
      dailyMinutesGoal: 60,
    });
    expect(completed.status).toBe(200);
    expect(completed.body.user.targetLevel).toBe('N3');
    expect(completed.body.user.dailyMinutesGoal).toBe(60);
    expect(completed.body.user.onboardingCompleted).toBe(true);
  });

  it('blocks cross-origin state-changing requests', async () => {
    process.env.APP_ORIGIN = 'http://localhost:3000';
    const response = await request(app)
      .post('/api/auth/register')
      .set('Origin', 'https://attacker.example')
      .send({ name: 'Bad Actor', email: 'bad@example.com', password: 'a-strong-test-password' });
    expect(response.status).toBe(403);
  });
});

const account = { name: 'Edge Learner', email: 'edge@example.com', password: 'a-strong-test-password' };
const signUp = async () => {
  const response = await request(app).post('/api/auth/register').send(account);
  return { id: response.body.user.id as string, cookie: response.headers['set-cookie'][0] };
};

describe('hardening', () => {
  it('rejects unauthenticated and forged-cookie requests', async () => {
    for (const cookie of ['', `kihon_session=${'x'.repeat(43)}`]) {
      for (const [method, url] of [['get', '/api/auth/me'], ['post', '/api/onboarding/complete'], ['patch', '/api/onboarding/profile'], ['post', '/api/sensei']] as const) {
        expect((await request(app)[method](url).set('Cookie', cookie).send({})).status).toBe(401);
      }
    }
  });

  it('expires sessions, removes them, and still allows logout', async () => {
    const { cookie } = await signUp();
    await prisma.session.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    expect((await request(app).get('/api/auth/me').set('Cookie', cookie)).status).toBe(401);
    expect(await prisma.session.count()).toBe(0);
    expect((await request(app).post('/api/auth/logout').set('Cookie', cookie)).status).toBe(204);
  });

  it('handles concurrent use of an expired session without errors', async () => {
    const { cookie } = await signUp();
    await prisma.session.updateMany({ data: { expiresAt: new Date(0) } });
    const all = await Promise.all(Array.from({ length: 5 }, () => request(app).get('/api/auth/me').set('Cookie', cookie)));
    expect(all.map((r) => r.status)).toEqual([401, 401, 401, 401, 401]);
  });

  it('rotates the session on sign-in and blocks suspended users', async () => {
    const { id, cookie } = await signUp();
    await request(app).post('/api/auth/login').set('Cookie', cookie).send(account);
    expect((await request(app).get('/api/auth/me').set('Cookie', cookie)).status).toBe(401);
    await prisma.user.update({ where: { id }, data: { status: 'SUSPENDED' } });
    expect((await request(app).post('/api/auth/login').send(account)).status).toBe(401);
  });

  it('returns one 201 and one 409 for simultaneous registrations', async () => {
    const both = await Promise.all([1, 2].map(() => request(app).post('/api/auth/register').send(account)));
    expect(both.map((r) => r.status).sort()).toEqual([201, 409]);
  });

  it('validates input, ignores role changes and persists the profile', async () => {
    const { id, cookie } = await signUp();
    const patch = (body: object) => request(app).patch('/api/onboarding/profile').set('Cookie', cookie).send(body);
    expect((await patch({ dailyMinutesGoal: 9999 })).status).toBe(400);
    expect((await patch({ role: 'ADMIN' })).status).toBe(400);
    expect((await patch({ role: 'ADMIN', dailyReminder: false })).body.user).toMatchObject({ role: 'USER', dailyReminder: false });
    expect((await request(app).get('/api/auth/me').set('Cookie', cookie)).body.user.dailyReminder).toBe(false);
    const short = await request(app).post('/api/onboarding/placement').send({ answers: [] });
    expect(short.status).toBe(400);
    await expect(prisma.user.update({ where: { id }, data: { email: 'UPPER@example.com' } })).rejects.toThrow();
  });

  it('returns safe errors and security headers', async () => {
    const bad = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{oops');
    expect(bad.status).toBe(400);
    expect(bad.headers['x-content-type-options']).toBe('nosniff');
    expect(bad.headers['cache-control']).toBe('no-store');
    expect((await request(app).get('/api/nope')).status).toBe(404);
  });

  it('rate limits repeated sign-in attempts', async () => {
    let status = 0;
    for (let i = 0; i < 11; i++) status = (await request(app).post('/api/auth/login').send(account)).status;
    expect(status).toBe(429);
  });
});
