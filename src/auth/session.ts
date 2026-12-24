import { createHash, randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

export const SESSION_COOKIE = 'kihon_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_TTL_MS,
  };
}

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export async function createSession(userId: string, req: Request, res: Response) {
  // Replace the browser's previous session and purge this user's expired ones.
  const previous = req.cookies?.[SESSION_COOKIE];
  await prisma.session.deleteMany({
    where: {
      OR: [
        { userId, expiresAt: { lte: new Date() } },
        ...(typeof previous === 'string' ? [{ tokenHash: hashToken(previous) }] : []),
      ],
    },
  });

  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.session.create({
    data: { userId, tokenHash: hashToken(token), expiresAt },
  });

  res.cookie(SESSION_COOKIE, token, cookieOptions());
}

export async function revokeSession(req: Request, res: Response) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (typeof token === 'string' && token.length > 0) {
    await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
}

export async function findSessionUser(req: Request) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (typeof token !== 'string' || token.length < 32) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { include: { profile: true } } },
  });

  if (!session || session.expiresAt <= new Date() || session.user.status !== 'ACTIVE') {
    if (session) await prisma.session.deleteMany({ where: { id: session.id } });
    return null;
  }

  await prisma.session.updateMany({
    where: { id: session.id },
    data: { lastSeenAt: new Date() },
  });

  return session.user;
}
