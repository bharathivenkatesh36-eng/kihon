import { prisma } from '../lib/prisma';
import type { JLPTLevel } from '../types';

export async function listPaths(userId?: string) {
  const [paths, enrollments] = await Promise.all([
    prisma.learningPath.findMany({ orderBy: { level: 'asc' } }),
    userId ? prisma.pathEnrollment.findMany({ where: { userId } }) : [],
  ]);
  const started = new Map(enrollments.map((e) => [e.level, e.startedAt]));
  return paths.map((p) => ({ level: p.level, content: p.content, startedAt: started.get(p.level) ?? null }));
}

/** Idempotent: repeating it keeps the first start date. */
export async function startPath(userId: string, level: JLPTLevel) {
  const [, user] = await prisma.$transaction([
    prisma.pathEnrollment.createMany({ data: [{ userId, level }], skipDuplicates: true }),
    prisma.user.update({
      where: { id: userId },
      data: { profile: { update: { currentLevel: level } } },
      include: { profile: true },
    }),
  ]);
  return user;
}
