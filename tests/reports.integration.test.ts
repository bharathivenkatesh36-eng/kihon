import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../server';
import { authStore } from '../src/routes/auth';
import { prisma } from '../src/lib/prisma';

beforeEach(async () => {
  await authStore.resetAll();
  await prisma.report.deleteMany();
  await prisma.studyGroup.deleteMany();
  await prisma.user.deleteMany();
});

async function learner(name: string) {
  const res = await request(app).post('/api/auth/register').send({ name, email: `${name}@example.com`, password: 'a-strong-test-password' });
  const cookie = res.headers['set-cookie'][0];
  return {
    id: res.body.user.id as string,
    report: (body: object) => request(app).post('/api/reports').set('Cookie', cookie).send(body),
  };
}

async function scene() {
  const [aki, ben, cho] = [await learner('aki'), await learner('ben'), await learner('cho')];
  const group = await prisma.studyGroup.create({
    data: { name: 'Circle', description: '', level: 'N5', members: { create: [{ userId: aki.id, role: 'OWNER', joined: true }, { userId: ben.id, joined: true }] } },
  });
  const message = await prisma.groupMessage.create({ data: { groupId: group.id, userId: ben.id, body: 'rude words' } });
  return { aki, ben, cho, group, message };
}

describe('reporting', () => {
  it('requires sign-in', async () => {
    expect((await request(app).post('/api/reports').send({})).status).toBe(401);
  });

  it('stores user, group and message reports without revealing anything back', async () => {
    const { aki, ben, group, message } = await scene();
    const responses = [
      await aki.report({ entityType: 'USER', targetId: ben.id, reason: 'SPAM' }),
      await aki.report({ entityType: 'GROUP', targetId: group.id, reason: 'SUSPICIOUS' }),
      await aki.report({ entityType: 'MESSAGE', targetId: message.id, reason: 'HATE', description: 'details' }),
    ];
    expect(responses.map((r) => r.status)).toEqual([201, 201, 201]);
    expect(responses[0].body).toEqual({ received: true, duplicate: false });
    expect(await prisma.report.findFirst({ where: { entityType: 'MESSAGE' } })).toMatchObject({ reporterId: aki.id, reportedUserId: ben.id, snapshot: 'rude words', status: 'PENDING' });
  });

  it('hides targets the reporter cannot see', async () => {
    const { ben, cho, group, message } = await scene();
    for (const body of [
      { entityType: 'USER', targetId: ben.id, reason: 'SPAM' },
      { entityType: 'GROUP', targetId: group.id, reason: 'SPAM' },
      { entityType: 'MESSAGE', targetId: message.id, reason: 'SPAM' },
    ]) expect((await cho.report(body)).status).toBe(404);
  });

  it('rejects self-reports, wrong reasons and bad input', async () => {
    const { aki, ben, message } = await scene();
    expect((await aki.report({ entityType: 'USER', targetId: aki.id, reason: 'SPAM' })).status).toBe(400);
    expect((await ben.report({ entityType: 'MESSAGE', targetId: message.id, reason: 'SPAM' })).status).toBe(400);
    expect((await aki.report({ entityType: 'USER', targetId: ben.id, reason: 'HATE' })).status).toBe(400);
    expect((await aki.report({ entityType: 'PLANET', targetId: ben.id, reason: 'SPAM' })).status).toBe(400);
    expect(await prisma.report.count()).toBe(0);
  });

  it('keeps one open report for simultaneous duplicates, then rate limits', async () => {
    const { aki, ben } = await scene();
    const body = { entityType: 'USER', targetId: ben.id, reason: 'SPAM' };
    const both = await Promise.all([aki.report(body), aki.report(body)]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 201]);
    expect(await prisma.report.count()).toBe(1);
    for (let i = 0; i < 3; i++) await aki.report(body);
    expect((await aki.report(body)).status).toBe(429);
  });

  it('keeps the evidence after the group is deleted', async () => {
    const { aki, group, message } = await scene();
    await aki.report({ entityType: 'MESSAGE', targetId: message.id, reason: 'HATE' });
    await prisma.studyGroup.delete({ where: { id: group.id } });
    expect(await prisma.report.findFirst()).toMatchObject({ reportedMessageId: null, reportedGroupId: null, snapshot: 'rude words' });
  });
});
