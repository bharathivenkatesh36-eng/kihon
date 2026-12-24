import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { requireAuth, requireSameOrigin } from '../auth/middleware';
import { prisma } from '../lib/prisma';

const REASONS = {
  USER: ['HARASSMENT', 'SPAM', 'IMPERSONATION', 'INAPPROPRIATE', 'OTHER'],
  GROUP: ['INAPPROPRIATE', 'HARASSMENT', 'SPAM', 'SUSPICIOUS', 'OTHER'],
  MESSAGE: ['HARASSMENT', 'HATE', 'SPAM', 'INAPPROPRIATE', 'OTHER'],
} as const;

const description = z.string().trim().max(1000).default('');
const input = z.discriminatedUnion('entityType', [
  z.object({ entityType: z.literal('USER'), targetId: z.string().min(1).max(40), reason: z.enum(REASONS.USER), description }),
  z.object({ entityType: z.literal('GROUP'), targetId: z.string().min(1).max(40), reason: z.enum(REASONS.GROUP), description }),
  z.object({ entityType: z.literal('MESSAGE'), targetId: z.coerce.number().int().positive().max(2147483647), reason: z.enum(REASONS.MESSAGE), description }),
]);

/** Resolves a target only if the reporter can actually see it; otherwise null. */
async function findTarget(me: string, data: z.infer<typeof input>) {
  if (data.entityType === 'USER') {
    const userId = data.targetId;
    const user = await prisma.user.findFirst({
      where: {
        id: userId,
        OR: [
          { friendshipsA: { some: { bId: me } } },
          { friendshipsB: { some: { aId: me } } },
          { blocksReceived: { some: { blockerId: me } } },
          { memberships: { some: { group: { members: { some: { userId: me } } } } } },
        ],
      },
      include: { profile: true },
    });
    return user && { reportedUserId: user.id, snapshot: user.profile?.displayName ?? 'Learner' };
  }
  if (data.entityType === 'GROUP') {
    const group = await prisma.studyGroup.findFirst({ where: { id: data.targetId, members: { some: { userId: me } } } });
    return group && { reportedGroupId: group.id, snapshot: `${group.name}\n${group.description}` };
  }
  const message = await prisma.groupMessage.findFirst({
    where: { id: data.targetId, group: { members: { some: { userId: me, joined: true } } } },
  });
  return message && { reportedMessageId: message.id, reportedGroupId: message.groupId, reportedUserId: message.userId, snapshot: message.body };
}

export const reportsRouter = Router();
reportsRouter.use(requireSameOrigin, requireAuth);

// Submission only: reports are never readable through this router.
reportsRouter.post(
  '/',
  rateLimit({
    windowMs: 10 * 60_000,
    limit: 5,
    keyGenerator: (_req, res) => res.locals.authUser.id as string,
    message: { error: 'Too many reports. Please try again later.' },
  }),
  async (req, res, next) => {
    try {
      const me: string = res.locals.authUser.id;
      const parsed = input.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Please choose a valid reason and keep the description under 1000 characters.' });
        return;
      }
      const data = parsed.data;
      const target = await findTarget(me, data);
      if (!target) {
        res.status(404).json({ error: 'That item could not be found.' });
        return;
      }
      if (('reportedUserId' in target && target.reportedUserId === me)) {
        res.status(400).json({ error: 'You cannot report yourself.' });
        return;
      }
      // The partial unique index keeps one open report per reporter and target.
      const { count } = await prisma.report.createMany({
        data: [{ ...target, reporterId: me, entityType: data.entityType, targetKey: `${data.entityType}:${data.targetId}`, reason: data.reason, description: data.description }],
        skipDuplicates: true,
      });
      res.status(count ? 201 : 200).json({ received: true, duplicate: !count });
    } catch (error) {
      next(error);
    }
  },
);
