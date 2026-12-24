import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../server';
import { authStore } from '../src/routes/auth';
import { prisma } from '../src/lib/prisma';

beforeEach(async () => {
  await authStore.resetAll();
  await prisma.studyGroup.deleteMany();
  await prisma.user.deleteMany();
});

async function learner(name: string) {
  const res = await request(app).post('/api/auth/register').send({ name, email: `${name}@example.com`, password: 'a-strong-test-password' });
  const cookie = res.headers['set-cookie'][0];
  const call = (method: 'get' | 'post' | 'patch' | 'delete', url: string, body?: object) =>
    request(app)[method](`/api/social${url}`).set('Cookie', cookie).send(body);
  return { id: res.body.user.id as string, call, me: async () => (await call('get', '/me')).body };
}

async function friends() {
  const aki = await learner('aki');
  const ben = await learner('ben');
  await aki.call('post', '/friends', { code: (await ben.me()).friendCode });
  await ben.call('patch', `/friends/${(await ben.me()).friends[0].linkId}`);
  return { aki, ben };
}

describe('friends and study groups', () => {
  it('requires sign-in', async () => {
    expect((await request(app).get('/api/social/me')).status).toBe(401);
  });

  it('lets only the recipient accept, stores one request, and hides email', async () => {
    const aki = await learner('aki');
    const ben = await learner('ben');
    const code = (await ben.me()).friendCode;
    await Promise.all([aki.call('post', '/friends', { code }), aki.call('post', '/friends', { code })]);
    expect(await prisma.friendship.count()).toBe(1);
    const linkId = (await aki.me()).friends[0].linkId;
    expect((await aki.call('patch', `/friends/${linkId}`)).status).toBe(404);
    expect(JSON.stringify(await ben.me())).not.toContain('@example.com');
    expect((await aki.call('post', '/friends', { code: 'short' })).status).toBe(400);
  });

  it('invites, joins, chats and keeps outsiders out', async () => {
    const { aki, ben } = await friends();
    const cho = await learner('cho');
    const { id } = (await aki.call('post', '/groups', { name: 'Kanji circle', level: 'N5' })).body;
    expect((await aki.call('post', `/groups/${id}/invites`, { userId: cho.id })).status).toBe(403);
    await aki.call('post', `/groups/${id}/invites`, { userId: ben.id });
    expect((await ben.call('get', `/groups/${id}`)).status).toBe(404);
    await ben.call('post', `/groups/${id}/respond`, { accept: true });
    expect((await ben.call('post', `/groups/${id}/messages`, { body: 'こんにちは' })).status).toBe(201);
    expect((await aki.call('get', `/groups/${id}/messages`)).body.messages[0]).toMatchObject({ body: 'こんにちは', author: 'ben' });
    for (const url of [`/groups/${id}`, `/groups/${id}/messages`]) expect((await cho.call('get', url)).status).toBe(404);
    expect((await cho.call('post', `/groups/${id}/messages`, { body: 'hi' })).status).toBe(404);
    expect((await cho.call('post', `/groups/${id}/respond`, { accept: true })).status).toBe(404);
  });

  it('enforces roles and cuts off removed members', async () => {
    const { aki, ben } = await friends();
    const { id } = (await aki.call('post', '/groups', { name: 'Speaking', level: 'N4' })).body;
    await aki.call('post', `/groups/${id}/invites`, { userId: ben.id });
    await ben.call('post', `/groups/${id}/respond`, { accept: true });
    expect((await ben.call('patch', `/groups/${id}/members/${ben.id}`, { role: 'ADMIN' })).status).toBe(403);
    expect((await ben.call('delete', `/groups/${id}/members/${aki.id}`)).status).toBe(403);
    expect((await aki.call('delete', `/groups/${id}/members/${aki.id}`)).status).toBe(403);
    expect((await aki.call('patch', `/groups/${id}/members/${ben.id}`, { role: 'OWNER' })).status).toBe(400);
    expect((await aki.call('delete', `/groups/${id}/members/${ben.id}`)).status).toBe(204);
    expect((await ben.call('get', `/groups/${id}/messages`)).status).toBe(404);
  });
});
