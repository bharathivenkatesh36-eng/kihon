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

describe('blocking', () => {
  it('ends the friendship, refuses new requests and invites, and can be undone', async () => {
    const { aki, ben } = await friends();
    const { id } = (await aki.call('post', '/groups', { name: 'Circle', level: 'N5' })).body;
    const benCode = (await ben.me()).friendCode;
    const akiCode = (await aki.me()).friendCode;
    expect((await aki.call('post', '/blocks', { userId: ben.id })).status).toBe(201);
    expect(await prisma.friendship.count()).toBe(0);
    expect((await ben.call('post', '/friends', { code: akiCode })).status).toBe(404);
    expect((await aki.call('post', '/friends', { code: benCode })).status).toBe(404);
    expect((await aki.call('post', `/groups/${id}/invites`, { userId: ben.id })).status).toBe(403);
    expect((await ben.me()).blocked).toEqual([]);
    await ben.call('delete', `/blocks/${aki.id}`);
    expect((await aki.me()).blocked).toHaveLength(1);
    await aki.call('delete', `/blocks/${ben.id}`);
    expect((await ben.call('post', '/friends', { code: akiCode })).status).toBe(201);
  });
});

describe('group lifecycle', () => {
  async function group() {
    const { aki, ben } = await friends();
    const { id } = (await aki.call('post', '/groups', { name: 'Circle', level: 'N5' })).body;
    await aki.call('post', `/groups/${id}/invites`, { userId: ben.id });
    await ben.call('post', `/groups/${id}/respond`, { accept: true });
    return { aki, ben, id: id as string };
  }
  const owners = (groupId: string) => prisma.groupMember.count({ where: { groupId, role: 'OWNER' } });

  it('lets only the owner edit and delete, removing messages too', async () => {
    const { aki, ben, id } = await group();
    await ben.call('post', `/groups/${id}/messages`, { body: 'hi' });
    await aki.call('patch', `/groups/${id}/members/${ben.id}`, { role: 'ADMIN' });
    expect((await ben.call('patch', `/groups/${id}`, { name: 'Mine', level: 'N1' })).status).toBe(403);
    expect((await ben.call('delete', `/groups/${id}`)).status).toBe(403);
    expect((await aki.call('patch', `/groups/${id}`, { name: 'x', level: 'N9' })).status).toBe(400);
    expect((await aki.call('patch', `/groups/${id}`, { name: 'Renamed', level: 'N4' })).status).toBe(200);
    expect((await aki.call('delete', `/groups/${id}`)).status).toBe(204);
    expect(await prisma.groupMessage.count()).toBe(0);
    expect(await prisma.groupMember.count()).toBe(0);
  });

  it('keeps exactly one owner through transfer, then lets the old owner leave', async () => {
    const { aki, ben, id } = await group();
    expect((await ben.call('post', `/groups/${id}/owner`, { userId: ben.id })).status).toBe(403);
    expect((await aki.call('post', `/groups/${id}/owner`, { userId: 'nobody' })).status).toBe(409);
    expect(await owners(id)).toBe(1);
    expect((await aki.call('delete', `/groups/${id}/members/${aki.id}`)).status).toBe(403);
    await Promise.all([1, 2].map(() => aki.call('post', `/groups/${id}/owner`, { userId: ben.id })));
    expect(await owners(id)).toBe(1);
    expect((await aki.call('delete', `/groups/${id}/members/${aki.id}`)).status).toBe(204);
    await expect(prisma.groupMember.create({ data: { groupId: id, userId: aki.id, role: 'OWNER' } })).rejects.toThrow();
  });

  it('hides messages between blocked members who share a group', async () => {
    const { aki, ben, id } = await group();
    await ben.call('post', `/groups/${id}/messages`, { body: 'hi' });
    await aki.call('post', '/blocks', { userId: ben.id });
    expect((await aki.call('get', `/groups/${id}/messages`)).body.messages).toEqual([]);
  });
});
