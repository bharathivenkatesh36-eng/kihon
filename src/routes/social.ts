import { Router, type NextFunction, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { requireAuth, requireSameOrigin } from '../auth/middleware';
import { jlptLevelSchema } from '../auth/validation';
import { prisma } from '../lib/prisma';

export const socialRouter = Router();
socialRouter.use(requireSameOrigin, requireAuth);

type Handler = (req: Request, res: Response, me: string) => Promise<unknown>;
const run = (handler: Handler) => (req: Request, res: Response, next: NextFunction) =>
  handler(req, res, res.locals.authUser.id).catch((error) =>
    error instanceof z.ZodError ? res.status(400).json({ error: 'Please check what you entered.' }) : next(error),
  );
const limit = (max: number) =>
  rateLimit({ windowMs: 60_000, limit: max, message: { error: 'Too many requests. Please wait a minute.' } });
const fail = (res: Response, status: number, error: string) => res.status(status).json({ error });
// Only names are shared with other learners, never email addresses.
const named = { select: { id: true, profile: { select: { displayName: true } } } } as const;
const person = (u: { id: string; profile: { displayName: string } | null }) => ({ id: u.id, name: u.profile?.displayName ?? 'Learner' });
const pair = (x: string, y: string) => (x < y ? { aId: x, bId: y } : { aId: y, bId: x });
const id = (value: unknown) => z.string().min(1).max(40).parse(value);
const membership = (groupId: string, userId: string) =>
  prisma.groupMember.findUnique({ where: { groupId_userId: { groupId, userId } } });
/** Returns the caller's joined membership. Outsiders get the same 404 as a missing group. */
async function member(req: Request, res: Response, me: string) {
  const found = await membership(id(req.params.id), me);
  if (found?.joined) return found;
  fail(res, 404, 'Group not found.');
  return null;
}

socialRouter.get('/me', run(async (_req, res, me) => {
  const [user, links, memberships] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: me }, select: { friendCode: true } }),
    prisma.friendship.findMany({ where: { OR: [{ aId: me }, { bId: me }] }, include: { a: named, b: named } }),
    prisma.groupMember.findMany({ where: { userId: me }, include: { group: true } }),
  ]);
  res.json({
    friendCode: user.friendCode,
    friends: links.map((l) => ({
      ...person(l.aId === me ? l.b : l.a),
      linkId: l.id,
      status: l.accepted ? 'friend' : l.requesterId === me ? 'sent' : 'received',
    })),
    groups: memberships.map((m) => ({ id: m.groupId, name: m.group.name, level: m.group.level, joined: m.joined })),
  });
}));

socialRouter.post('/friends', limit(10), run(async (req, res, me) => {
  const code = z.string().trim().toLowerCase().length(12).parse(req.body.code);
  const other = await prisma.user.findUnique({ where: { friendCode: code }, select: { id: true, status: true } });
  if (!other || other.status !== 'ACTIVE' || other.id === me) return fail(res, 404, 'No learner found for that code.');
  await prisma.friendship.createMany({ data: [{ ...pair(me, other.id), requesterId: me }], skipDuplicates: true });
  res.status(201).json({});
}));

socialRouter.patch('/friends/:id', run(async (req, res, me) => {
  // Only the person who received the request can accept it.
  const { count } = await prisma.friendship.updateMany({
    where: { id: id(req.params.id), requesterId: { not: me }, OR: [{ aId: me }, { bId: me }] },
    data: { accepted: true },
  });
  return count ? res.json({}) : fail(res, 404, 'Request not found.');
}));

socialRouter.delete('/friends/:id', run(async (req, res, me) => {
  const { count } = await prisma.friendship.deleteMany({ where: { id: id(req.params.id), OR: [{ aId: me }, { bId: me }] } });
  return count ? res.status(204).end() : fail(res, 404, 'Friend not found.');
}));

socialRouter.post('/groups', limit(5), run(async (req, res, me) => {
  const data = z
    .object({ name: z.string().trim().min(2).max(60), description: z.string().trim().max(300).default(''), level: jlptLevelSchema })
    .parse(req.body);
  const group = await prisma.studyGroup.create({ data: { ...data, members: { create: { userId: me, role: 'OWNER', joined: true } } } });
  res.status(201).json({ id: group.id });
}));

socialRouter.get('/groups/:id', run(async (req, res, me) => {
  const mine = await member(req, res, me);
  if (!mine) return;
  const group = await prisma.studyGroup.findUniqueOrThrow({
    where: { id: mine.groupId },
    include: { members: { include: { user: named } } },
  });
  res.json({
    id: group.id, name: group.name, description: group.description, level: group.level, myRole: mine.role, myId: me,
    members: group.members.map((m) => ({ ...person(m.user), role: m.role, joined: m.joined })),
  });
}));

socialRouter.post('/groups/:id/invites', limit(20), run(async (req, res, me) => {
  const mine = await member(req, res, me);
  if (!mine) return;
  if (mine.role === 'MEMBER') return fail(res, 403, 'Only group admins can invite.');
  const userId = id(req.body.userId);
  const friend = await prisma.friendship.findFirst({ where: { ...pair(me, userId), accepted: true } });
  if (!friend) return fail(res, 403, 'You can only invite your friends.');
  await prisma.groupMember.createMany({ data: [{ groupId: mine.groupId, userId }], skipDuplicates: true });
  res.status(201).json({});
}));

socialRouter.post('/groups/:id/respond', run(async (req, res, me) => {
  const accept = z.boolean().parse(req.body.accept);
  const where = { groupId: id(req.params.id), userId: me, joined: false };
  const { count } = accept
    ? await prisma.groupMember.updateMany({ where, data: { joined: true } })
    : await prisma.groupMember.deleteMany({ where });
  return count ? res.json({}) : fail(res, 404, 'Invitation not found.');
}));

socialRouter.patch('/groups/:id/members/:userId', run(async (req, res, me) => {
  const mine = await member(req, res, me);
  if (!mine) return;
  if (mine.role !== 'OWNER') return fail(res, 403, 'Only the owner can change roles.');
  const role = z.enum(['ADMIN', 'MEMBER']).parse(req.body.role);
  const { count } = await prisma.groupMember.updateMany({
    where: { groupId: mine.groupId, userId: id(req.params.userId), joined: true, role: { not: 'OWNER' } },
    data: { role },
  });
  return count ? res.json({}) : fail(res, 404, 'Member not found.');
}));

socialRouter.delete('/groups/:id/members/:userId', run(async (req, res, me) => {
  const mine = await member(req, res, me);
  if (!mine) return;
  const target = await membership(mine.groupId, id(req.params.userId));
  if (!target) return fail(res, 404, 'Member not found.');
  const self = target.userId === me;
  const allowed = target.role !== 'OWNER' && (self || mine.role === 'OWNER' || (mine.role === 'ADMIN' && target.role === 'MEMBER'));
  if (!allowed) return fail(res, 403, 'You cannot remove this member.');
  await prisma.groupMember.deleteMany({ where: { groupId: mine.groupId, userId: target.userId } });
  res.status(204).end();
}));

socialRouter.get('/groups/:id/messages', run(async (req, res, me) => {
  const mine = await member(req, res, me);
  if (!mine) return;
  const before = z.coerce.number().int().positive().optional().parse(req.query.before);
  const rows = await prisma.groupMessage.findMany({
    where: { groupId: mine.groupId, ...(before ? { id: { lt: before } } : {}) },
    orderBy: { id: 'desc' },
    take: 50,
    include: { user: named },
  });
  res.json({ messages: rows.reverse().map((m) => ({ id: m.id, body: m.body, author: person(m.user).name, createdAt: m.createdAt })) });
}));

socialRouter.post('/groups/:id/messages', limit(30), run(async (req, res, me) => {
  const mine = await member(req, res, me);
  if (!mine) return;
  const body = z.string().trim().min(1).max(1000).parse(req.body.body);
  await prisma.groupMessage.create({ data: { groupId: mine.groupId, userId: me, body } });
  res.status(201).json({});
}));
