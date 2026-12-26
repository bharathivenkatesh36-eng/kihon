import { Router } from 'express';
import { requireAdmin, requireAuth, requireSameOrigin } from '../auth/middleware';
import { prisma } from '../lib/prisma';

export const adminRouter = Router();
adminRouter.use(requireSameOrigin, requireAuth, requireAdmin);

adminRouter.get('/summary', async (_req, res, next) => {
  try {
    const [modules, lessons, audio, awaitingReview] = await Promise.all([
      prisma.module.count(),
      prisma.lesson.count(),
      prisma.mediaAsset.count(),
      prisma.mediaAsset.count({ where: { verification: 'PENDING' } }),
    ]);
    res.json({ modules, lessons, audio, awaitingReview });
  } catch (error) {
    next(error);
  }
});
