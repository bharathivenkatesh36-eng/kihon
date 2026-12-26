import type { NextFunction, Request, Response } from 'express';
import { findSessionUser } from './session';

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await findSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    res.locals.authUser = user;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireSameOrigin(req: Request, res: Response, next: NextFunction) {
  const origin = req.get('origin');
  if (!origin) {
    next();
    return;
  }

  try {
    const supplied = new URL(origin);
    const configured = process.env.APP_ORIGIN;
    const expected = configured ? new URL(configured) : new URL(`${req.protocol}://${req.get('host')}`);

    if (supplied.origin !== expected.origin) {
      res.status(403).json({ error: 'Cross-origin request blocked.' });
      return;
    }
    next();
  } catch {
    res.status(403).json({ error: 'Invalid request origin.' });
  }
}

/** Use after requireAuth. The role comes from the database session lookup, never from the client. */
export function requireAdmin(_req: Request, res: Response, next: NextFunction) {
  if (res.locals.authUser?.role !== 'ADMIN') {
    res.status(403).json({ error: 'Admin access is required.' });
    return;
  }
  next();
}
