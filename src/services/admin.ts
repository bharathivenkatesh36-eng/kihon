import { prisma } from '../lib/prisma';

/** Grants or revokes the ADMIN role for an existing account. Only reachable from the command line. */
export async function setAdmin(email: string, admin: boolean) {
  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!user) throw new Error('No account with that email. Register in the app first.');
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { role: admin ? 'ADMIN' : 'USER' } }),
    prisma.contentAudit.create({ data: { action: admin ? 'GRANT_ADMIN' : 'REVOKE_ADMIN', targetType: 'User', targetId: user.id } }),
  ]);
}
