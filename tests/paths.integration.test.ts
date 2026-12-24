import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../server';
import { authStore } from '../src/routes/auth';
import { prisma } from '../src/lib/prisma';

beforeEach(async () => {
  await authStore.resetAll();
  await prisma.user.deleteMany();
});

const signUp = async (email: string) =>
  (await request(app).post('/api/auth/register').send({ name: 'Learner', email, password: 'a-strong-test-password' })).headers['set-cookie'][0];
const list = (cookie = '') => request(app).get('/api/paths').set('Cookie', cookie);
const start = (level: string, cookie = '') => request(app).post(`/api/paths/${level}/start`).set('Cookie', cookie);

describe('learning paths API', () => {
  it('lists five paths from the database, N5 first', async () => {
    const res = await list();
    expect(res.body.paths.map((p: { level: string }) => p.level)).toEqual(['N5', 'N4', 'N3', 'N2', 'N1']);
    expect(res.body.paths[0]).toMatchObject({ startedAt: null, content: { title: 'Foundation & Everyday Japanese' } });
  });
  it('requires sign-in, a valid level and the same origin', async () => {
    expect((await start('N5')).status).toBe(401);
    const cookie = await signUp('a@example.com');
    expect((await start('N9', cookie)).status).toBe(400);
    expect((await start('N5', cookie).set('Origin', 'https://attacker.example')).status).toBe(403);
  });
  it('persists a start once, even when submitted twice at the same time', async () => {
    const cookie = await signUp('a@example.com');
    const both = await Promise.all([start('N3', cookie), start('N3', cookie)]);
    expect(both.map((r) => r.status)).toEqual([200, 200]);
    expect(await prisma.pathEnrollment.count()).toBe(1);
    expect(both[0].body.user.level).toBe('N3');
    expect((await list(cookie)).body.paths[2].startedAt).toBeTruthy();
  });
  it('never shows one learner another learner’s enrollment', async () => {
    await start('N4', await signUp('a@example.com'));
    const other = await list(await signUp('b@example.com'));
    expect(other.body.paths.every((p: { startedAt: unknown }) => p.startedAt === null)).toBe(true);
  });
});
