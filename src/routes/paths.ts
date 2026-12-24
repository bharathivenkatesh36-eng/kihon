import { Router } from 'express';
import { findSessionUser } from '../auth/session';
import { requireAuth, requireSameOrigin } from '../auth/middleware';
import { jlptLevelSchema } from '../auth/validation';
import { toUserDto } from '../auth/userDto';
import { listPaths, startPath } from '../services/paths';

export const pathsRouter = Router();
pathsRouter.use(requireSameOrigin);

pathsRouter.get('/', async (req, res, next) => {
  try {
    const user = await findSessionUser(req);
    res.json({ paths: await listPaths(user?.id) });
  } catch (error) {
    next(error);
  }
});

pathsRouter.post('/:level/start', requireAuth, async (req, res, next) => {
  try {
    const level = jlptLevelSchema.safeParse(req.params.level);
    if (!level.success) {
      res.status(400).json({ error: 'Unknown JLPT level.' });
      return;
    }
    res.json({ user: toUserDto(await startPath(res.locals.authUser.id, level.data)) });
  } catch (error) {
    next(error);
  }
});
