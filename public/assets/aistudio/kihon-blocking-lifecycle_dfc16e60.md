# Kihon: blocking and group lifecycle
Write each of the 7 files to its path, replacing it completely.

===== BEGIN FILE: docs/API.md =====
# API
| Method | Path | Auth | Result |
|---|---|---|---|
| POST | /api/auth/register, /login | no | `{user}` and session cookie |
| POST | /api/auth/logout | no | 204 |
| GET | /api/auth/me | cookie | `{user}` or 401 |
| GET, POST | /api/onboarding/placement | optional | questions / score |
| POST, PATCH | /api/onboarding/complete, /profile | yes | `{user}` |
| GET | /api/paths | optional | `{paths:[{level,content,startedAt}]}` |
| POST | /api/paths/:level/start | yes | `{user}`; idempotent |
| POST | /api/sensei | yes | tutor reply |

## Friends and study groups (sign-in required, under /api/social)
`POST /blocks {userId}` · `DELETE /blocks/:userId` · `PATCH|DELETE /groups/:id` (owner) · `POST /groups/:id/owner {userId}` · `GET /me` · `POST /friends {code}` · `PATCH|DELETE /friends/:id` · `POST /groups {name,level,description?}` · `GET /groups/:id` · `POST /groups/:id/invites {userId}` · `POST /groups/:id/respond {accept}` · `PATCH|DELETE /groups/:id/members/:userId` · `GET /groups/:id/messages?before=` · `POST /groups/:id/messages {body}`
===== END FILE: docs/API.md =====

===== BEGIN FILE: prisma/migrations/20261224010000_blocks_one_owner/migration.sql =====
CREATE TABLE "Block" ("blockerId" TEXT NOT NULL,"blockedId" TEXT NOT NULL,CONSTRAINT "Block_pkey" PRIMARY KEY ("blockerId","blockedId"));
CREATE INDEX "Block_blockedId_idx" ON "Block"("blockedId");
ALTER TABLE "Block" ADD CONSTRAINT "Block_blockerId_fkey" FOREIGN KEY ("blockerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Block" ADD CONSTRAINT "Block_blockedId_fkey" FOREIGN KEY ("blockedId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
CREATE UNIQUE INDEX "GroupMember_one_owner_key" ON "GroupMember"("groupId") WHERE "role" = 'OWNER';
===== END FILE: prisma/migrations/20261224010000_blocks_one_owner/migration.sql =====

===== BEGIN FILE: prisma/schema.prisma =====
generator client {
  provider   = "prisma-client-js"
  engineType = "client"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  USER
  ADMIN
}

enum UserStatus {
  ACTIVE
  SUSPENDED
}

enum JLPTLevel {
  N5
  N4
  N3
  N2
  N1
}

model User {
  id              String           @id @default(cuid())
  email           String           @unique @db.VarChar(254)
  passwordHash    String
  role            UserRole         @default(USER)
  status          UserStatus       @default(ACTIVE)
  emailVerifiedAt DateTime?
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
  profile         LearnerProfile?
  sessions        Session[]
  enrollments     PathEnrollment[]
  friendCode      String           @unique @default(dbgenerated("substr(md5((random())::text), 1, 12)"))
  blocksMade      Block[]          @relation("blocker")
  blocksReceived  Block[]          @relation("blocked")
  friendshipsA    Friendship[]     @relation("friendA")
  friendshipsB    Friendship[]     @relation("friendB")
  memberships     GroupMember[]
  groupMessages   GroupMessage[]
  placementAttempts PlacementAttempt[]

  @@index([createdAt])
}

model LearnerProfile {
  id                    String    @id @default(cuid())
  userId                String    @unique
  displayName           String    @db.VarChar(80)
  currentLevel          JLPTLevel @default(N5)
  targetLevel           JLPTLevel @default(N5)
  dailyMinutesGoal      Int       @default(30)
  paceLabel             String    @default("30 min · Steady")
  dailyReminder         Boolean   @default(true)
  voiceRoomAlerts       Boolean   @default(true)
  onboardingCompletedAt DateTime?
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt
  user                  User      @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Session {
  id        String   @id @default(cuid())
  tokenHash String   @unique
  userId    String
  expiresAt DateTime
  createdAt DateTime @default(now())
  lastSeenAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([expiresAt])
}

model PlacementAttempt {
  id                String    @id @default(cuid())
  userId            String
  score             Int
  totalQuestions    Int
  recommendedLevel JLPTLevel
  answers           Json
  createdAt         DateTime  @default(now())
  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, createdAt])
}

model LearningPath {
  level       JLPTLevel        @id
  content     Json
  enrollments PathEnrollment[]
}

model PathEnrollment {
  userId    String
  level     JLPTLevel
  startedAt DateTime     @default(now())
  user      User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  path      LearningPath @relation(fields: [level], references: [level])

  @@id([userId, level])
}

model Friendship {
  id          String  @id @default(cuid())
  aId         String
  bId         String
  requesterId String
  accepted    Boolean @default(false)
  a           User    @relation("friendA", fields: [aId], references: [id], onDelete: Cascade)
  b           User    @relation("friendB", fields: [bId], references: [id], onDelete: Cascade)

  @@unique([aId, bId])
  @@index([bId])
}

enum GroupRole {
  OWNER
  ADMIN
  MEMBER
}

model StudyGroup {
  id          String         @id @default(cuid())
  name        String         @db.VarChar(60)
  description String         @db.VarChar(300)
  level       JLPTLevel
  createdAt   DateTime       @default(now())
  members     GroupMember[]
  messages    GroupMessage[]
}

model GroupMember {
  groupId String
  userId  String
  role    GroupRole  @default(MEMBER)
  joined  Boolean    @default(false)
  group   StudyGroup @relation(fields: [groupId], references: [id], onDelete: Cascade)
  user    User       @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@id([groupId, userId])
  @@index([userId])
}

model GroupMessage {
  id        Int        @id @default(autoincrement())
  groupId   String
  userId    String
  body      String     @db.VarChar(1000)
  createdAt DateTime   @default(now())
  group     StudyGroup @relation(fields: [groupId], references: [id], onDelete: Cascade)
  user      User       @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([groupId, id])
}

model Block {
  blockerId String
  blockedId String
  blocker   User   @relation("blocker", fields: [blockerId], references: [id], onDelete: Cascade)
  blocked   User   @relation("blocked", fields: [blockedId], references: [id], onDelete: Cascade)

  @@id([blockerId, blockedId])
  @@index([blockedId])
}
===== END FILE: prisma/schema.prisma =====

===== BEGIN FILE: src/components/StudyGroups.tsx =====
import { useCallback, useEffect, useState, type FormEvent } from 'react';

type Overview = {
  friendCode: string;
  friends: Array<{ id: string; name: string; linkId: string; status: 'friend' | 'sent' | 'received' }>;
  blocked?: Array<{ id: string; name: string }>;
  groups: Array<{ id: string; name: string; level: string; joined: boolean }>;
};
type Group = {
  id: string; name: string; description: string; level: string; myRole: string; myId: string;
  members: Array<{ id: string; name: string; role: string; joined: boolean }>;
};
type Message = { id: number; body: string; author: string };

async function call<T>(path: string, method = 'GET', body?: object): Promise<T> {
  const res = await fetch(`/api/social${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? 'Something went wrong.');
  return data as T;
}

const box = 'border border-ink-black rounded-lg bg-pure-white p-4 flex flex-col gap-3';
const button = 'px-3 py-1.5 border border-ink-black rounded-sm font-label text-label-sm disabled:opacity-50';
const field = 'px-3 py-1.5 border border-ink-black rounded-sm bg-pure-white font-body text-body-sm';

export function StudyGroups() {
  const [data, setData] = useState<Overview | null>(null);
  const [openId, setOpenId] = useState(() => sessionStorage.getItem('kihon.group') ?? '');
  const [group, setGroup] = useState<Group | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [level, setLevel] = useState('N5');
  const [text, setText] = useState('');

  const load = useCallback(async () => {
    setData(await call<Overview>('/me'));
    if (!openId) return setGroup(null);
    try {
      setGroup(await call<Group>(`/groups/${openId}`));
      setMessages((await call<{ messages: Message[] }>(`/groups/${openId}/messages`)).messages);
    } catch (e) {
      // Removed from the group, or it no longer exists.
      setOpenId('');
      throw e;
    }
  }, [openId]);

  useEffect(() => sessionStorage.setItem('kihon.group', openId), [openId]);

  const refresh = useCallback(() => load().catch((e: Error) => setError(e.message)), [load]);
  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, 5000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const act = async (task: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await task();
      await load().catch(() => {});
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  };
  const submit = (task: () => Promise<unknown>, clear: () => void) => async (e: FormEvent) => {
    e.preventDefault();
    if (await act(task)) clear();
  };

  if (!data) {
    return (
      <section className={box}>
        <p role={error ? 'alert' : 'status'}>{error || 'Loading your study groups…'}</p>
        {error && <button type="button" className={button} onClick={() => { setError(''); refresh(); }}>Retry</button>}
      </section>
    );
  }

  const block = (userId: string, who: string) => {
    if (window.confirm(`Block ${who}? This ends your friendship and hides your messages from each other.`)) act(() => call('/blocks', 'POST', { userId }));
  };
  const invitable = data.friends.filter((f) => f.status === 'friend' && !group?.members.some((m) => m.id === f.id));

  return (
    <section aria-label="Friends and study groups" className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {error && <p role="alert" className="lg:col-span-3 p-3 bg-sakura-pink rounded-sm">{error}</p>}
      <div className={box}>
        <h2 className="font-headline text-headline-md">Friends</h2>
        <p className="font-body text-body-sm">Your friend code: <code>{data.friendCode}</code></p>
        <form className="flex gap-2" onSubmit={submit(() => call('/friends', 'POST', { code }), () => setCode(''))}>
          <input aria-label="Friend code" required minLength={12} maxLength={12} value={code} onChange={(e) => setCode(e.target.value)} placeholder="Friend’s code" className={`${field} flex-1 min-w-0`} />
          <button type="submit" disabled={busy} className={button}>Add friend</button>
        </form>
        {!data.friends.length && <p className="font-body text-body-sm">No friends yet. Share your code.</p>}
        {data.friends.map((f) => (
          <div key={f.linkId} className="flex items-center justify-between gap-2 flex-wrap">
            <span>{f.name}{f.status === 'sent' && ' (request sent)'}</span>
            <span className="flex gap-2">
              {f.status === 'received' && <button type="button" disabled={busy} className={button} onClick={() => act(() => call(`/friends/${f.linkId}`, 'PATCH'))}>Accept</button>}
              <button type="button" disabled={busy} className={button} onClick={() => act(() => call(`/friends/${f.linkId}`, 'DELETE'))}>Remove</button>
              <button type="button" disabled={busy} className={button} onClick={() => block(f.id, f.name)}>Block</button>
            </span>
          </div>
        ))}
        {data.blocked?.map((b) => (
          <div key={b.id} className="flex items-center justify-between gap-2">
            <span>{b.name} (blocked)</span>
            <button type="button" disabled={busy} className={button} onClick={() => act(() => call(`/blocks/${b.id}`, 'DELETE'))}>Unblock</button>
          </div>
        ))}
      </div>

      <div className={box}>
        <h2 className="font-headline text-headline-md">Study groups</h2>
        <form className="flex gap-2 flex-wrap" onSubmit={submit(() => call('/groups', 'POST', { name, level }), () => setName(''))}>
          <input aria-label="Group name" required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="New group name" className={`${field} flex-1 min-w-0`} />
          <select aria-label="Group level" value={level} onChange={(e) => setLevel(e.target.value)} className={field}>
            {['N5', 'N4', 'N3', 'N2', 'N1'].map((l) => <option key={l}>{l}</option>)}
          </select>
          <button type="submit" disabled={busy} className={button}>Create group</button>
        </form>
        {!data.groups.length && <p className="font-body text-body-sm">You are not in a group yet.</p>}
        {data.groups.map((g) => (
          <div key={g.id} className="flex items-center justify-between gap-2 flex-wrap">
            <span>{g.name} · {g.level}{!g.joined && ' (invitation)'}</span>
            {g.joined ? (
              <button type="button" className={button} onClick={() => { setMessages([]); setGroup(null); setOpenId(g.id); }}>Open</button>
            ) : (
              <span className="flex gap-2">
                <button type="button" disabled={busy} className={button} onClick={() => act(() => call(`/groups/${g.id}/respond`, 'POST', { accept: true }))}>Join</button>
                <button type="button" disabled={busy} className={button} onClick={() => act(() => call(`/groups/${g.id}/respond`, 'POST', { accept: false }))}>Decline</button>
              </span>
            )}
          </div>
        ))}
      </div>

      <div className={box}>
        {!group ? (
          <p className="font-body text-body-sm">{openId ? 'Opening group…' : 'Open a group to see members and chat.'}</p>
        ) : (
          <>
            <h2 className="font-headline text-headline-md">{group.name}</h2>
            {group.members.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2 flex-wrap font-body text-body-sm">
                <span>{m.name} · {m.joined ? m.role.toLowerCase() : 'invited'}</span>
                <span className="flex gap-2">
                  {group.myRole === 'OWNER' && m.role !== 'OWNER' && m.joined && (
                    <button type="button" className={button} onClick={() => act(() => call(`/groups/${group.id}/members/${m.id}`, 'PATCH', { role: m.role === 'ADMIN' ? 'MEMBER' : 'ADMIN' }))}>
                      {m.role === 'ADMIN' ? 'Remove admin' : 'Make admin'}
                    </button>
                  )}
                  {group.myRole === 'OWNER' && m.id !== group.myId && m.joined && (
                    <button type="button" disabled={busy} className={button} onClick={() => window.confirm(`Make ${m.name} the owner?`) && act(() => call(`/groups/${group.id}/owner`, 'POST', { userId: m.id }))}>Make owner</button>
                  )}
                  {m.id !== group.myId && <button type="button" disabled={busy} className={button} onClick={() => block(m.id, m.name)}>Block</button>}
                  {m.role !== 'OWNER' && (m.id === group.myId || group.myRole === 'OWNER' || (group.myRole === 'ADMIN' && m.role === 'MEMBER')) && (
                    <button type="button" className={button} onClick={() => act(() => call(`/groups/${group.id}/members/${m.id}`, 'DELETE'))}>
                      {m.id === group.myId ? 'Leave' : 'Remove'}
                    </button>
                  )}
                </span>
              </div>
            ))}
            {group.myRole === 'OWNER' && (
              <details key={group.id}>
                <summary className="cursor-pointer font-label text-label-sm">Edit group</summary>
                <form
                  className="flex flex-col gap-2 pt-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const values = Object.fromEntries(new FormData(e.currentTarget));
                    act(() => call(`/groups/${group.id}`, 'PATCH', values));
                  }}
                >
                  <input name="name" aria-label="Edit name" required minLength={2} maxLength={60} defaultValue={group.name} className={field} />
                  <input name="description" aria-label="Edit description" maxLength={300} defaultValue={group.description} className={field} />
                  <select name="level" aria-label="Edit level" defaultValue={group.level} className={field}>
                    {['N5', 'N4', 'N3', 'N2', 'N1'].map((l) => <option key={l}>{l}</option>)}
                  </select>
                  <button type="submit" disabled={busy} className={button}>Save changes</button>
                  <button type="button" disabled={busy} className={button} onClick={() => window.confirm(`Delete ${group.name} and all its messages?`) && act(async () => { await call(`/groups/${group.id}`, 'DELETE'); setOpenId(''); })}>Delete group</button>
                </form>
              </details>
            )}
            {group.myRole !== 'MEMBER' && invitable.map((f) => (
              <button key={f.id} type="button" disabled={busy} className={button} onClick={() => act(() => call(`/groups/${group.id}/invites`, 'POST', { userId: f.id }))}>Invite {f.name}</button>
            ))}
            <div role="log" className="max-h-64 overflow-y-auto border-t border-ink-black pt-2 font-body text-body-sm break-words">
              {!messages.length && <p>No messages yet.</p>}
              {messages.map((m) => <p key={m.id}><strong>{m.author}:</strong> {m.body}</p>)}
            </div>
            <form className="flex gap-2" onSubmit={submit(() => call(`/groups/${group.id}/messages`, 'POST', { body: text }), () => setText(''))}>
              <input aria-label="Message" required maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} className={`${field} flex-1 min-w-0`} />
              <button type="submit" disabled={busy} className={button}>Send</button>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
===== END FILE: src/components/StudyGroups.tsx =====

===== BEGIN FILE: src/routes/social.ts =====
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
  rateLimit({ windowMs: 60_000, limit: max, keyGenerator: (_req, res) => res.locals.authUser.id as string, message: { error: 'Too many requests. Please wait a minute.' } });
const fail = (res: Response, status: number, error: string) => res.status(status).json({ error });
// Only names are shared with other learners, never email addresses.
const named = { select: { id: true, profile: { select: { displayName: true } } } } as const;
const person = (u: { id: string; profile: { displayName: string } | null }) => ({ id: u.id, name: u.profile?.displayName ?? 'Learner' });
const pair = (x: string, y: string) => (x < y ? { aId: x, bId: y } : { aId: y, bId: x });
const id = (value: unknown) => z.string().min(1).max(40).parse(value);
const membership = (groupId: string, userId: string) =>
  prisma.groupMember.findUnique({ where: { groupId_userId: { groupId, userId } } });
/** IDs hidden from the caller: blocks in either direction. */
async function blockedIds(me: string) {
  const rows = await prisma.block.findMany({ where: { OR: [{ blockerId: me }, { blockedId: me }] } });
  return rows.map((r) => (r.blockerId === me ? r.blockedId : r.blockerId));
}
const groupInput = z.object({ name: z.string().trim().min(2).max(60), description: z.string().trim().max(300).default(''), level: jlptLevelSchema });
/** Returns the caller's joined membership. Outsiders get the same 404 as a missing group. */
async function member(req: Request, res: Response, me: string) {
  const found = await membership(id(req.params.id), me);
  if (found?.joined) return found;
  fail(res, 404, 'Group not found.');
  return null;
}

socialRouter.get('/me', run(async (_req, res, me) => {
  const [user, links, memberships, blocks] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: me }, select: { friendCode: true } }),
    prisma.friendship.findMany({ where: { OR: [{ aId: me }, { bId: me }] }, include: { a: named, b: named } }),
    prisma.groupMember.findMany({ where: { userId: me }, include: { group: true } }),
    prisma.block.findMany({ where: { blockerId: me }, include: { blocked: named } }),
  ]);
  res.json({
    friendCode: user.friendCode,
    blocked: blocks.map((b) => person(b.blocked)),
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
  if (!other || other.status !== 'ACTIVE' || other.id === me || (await blockedIds(me)).includes(other.id)) return fail(res, 404, 'No learner found for that code.');
  await prisma.friendship.createMany({ data: [{ ...pair(me, other.id), requesterId: me }], skipDuplicates: true });
  res.status(201).json({});
}));

socialRouter.patch('/friends/:id', run(async (req, res, me) => {
  // Only the person who received the request can accept it.
  const { count } = await prisma.friendship.updateMany({
    where: { id: id(req.params.id), requesterId: { notIn: [me, ...(await blockedIds(me))] }, OR: [{ aId: me }, { bId: me }] },
    data: { accepted: true },
  });
  return count ? res.json({}) : fail(res, 404, 'Request not found.');
}));

socialRouter.delete('/friends/:id', run(async (req, res, me) => {
  const { count } = await prisma.friendship.deleteMany({ where: { id: id(req.params.id), OR: [{ aId: me }, { bId: me }] } });
  return count ? res.status(204).end() : fail(res, 404, 'Friend not found.');
}));

socialRouter.post('/groups', limit(5), run(async (req, res, me) => {
  const data = groupInput.parse(req.body);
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
  if (!friend || (await blockedIds(me)).includes(userId)) return fail(res, 403, 'You can only invite your friends.');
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
  await prisma.groupMember.deleteMany({ where: { groupId: mine.groupId, userId: target.userId, role: { not: 'OWNER' } } });
  res.status(204).end();
}));

socialRouter.get('/groups/:id/messages', run(async (req, res, me) => {
  const mine = await member(req, res, me);
  if (!mine) return;
  const before = z.coerce.number().int().positive().optional().parse(req.query.before);
  const rows = await prisma.groupMessage.findMany({
    where: { groupId: mine.groupId, userId: { notIn: await blockedIds(me) }, ...(before ? { id: { lt: before } } : {}) },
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

socialRouter.post('/blocks', limit(10), run(async (req, res, me) => {
  const userId = id(req.body.userId);
  if (userId === me || !(await prisma.user.findUnique({ where: { id: userId }, select: { id: true } }))) return fail(res, 404, 'Learner not found.');
  // Ends the friendship and pending invitations. Joined groups are kept; messages are hidden both ways.
  await prisma.$transaction([
    prisma.block.createMany({ data: [{ blockerId: me, blockedId: userId }], skipDuplicates: true }),
    prisma.friendship.deleteMany({ where: pair(me, userId) }),
    prisma.groupMember.deleteMany({ where: { userId, joined: false, group: { members: { some: { userId: me, joined: true } } } } }),
    prisma.groupMember.deleteMany({ where: { userId: me, joined: false, group: { members: { some: { userId, joined: true } } } } }),
  ]);
  res.status(201).json({});
}));

socialRouter.delete('/blocks/:userId', run(async (req, res, me) => {
  await prisma.block.deleteMany({ where: { blockerId: me, blockedId: id(req.params.userId) } });
  res.status(204).end();
}));

async function owner(req: Request, res: Response, me: string) {
  const mine = await member(req, res, me);
  if (!mine || mine.role === 'OWNER') return mine;
  fail(res, 403, 'Only the owner can do this.');
  return null;
}

socialRouter.patch('/groups/:id', run(async (req, res, me) => {
  const mine = await owner(req, res, me);
  if (!mine) return;
  await prisma.studyGroup.update({ where: { id: mine.groupId }, data: groupInput.parse(req.body) });
  res.json({});
}));

socialRouter.delete('/groups/:id', run(async (req, res, me) => {
  const mine = await owner(req, res, me);
  if (!mine) return;
  // Memberships and messages cascade.
  await prisma.studyGroup.deleteMany({ where: { id: mine.groupId, members: { some: { userId: me, role: 'OWNER' } } } });
  res.status(204).end();
}));

socialRouter.post('/groups/:id/owner', run(async (req, res, me) => {
  const mine = await owner(req, res, me);
  if (!mine) return;
  const userId = id(req.body.userId);
  if (userId === me) return fail(res, 400, 'You already own this group.');
  const moved = await prisma
    .$transaction(async (tx) => {
      const from = await tx.groupMember.updateMany({ where: { groupId: mine.groupId, userId: me, role: 'OWNER' }, data: { role: 'ADMIN' } });
      const to = await tx.groupMember.updateMany({ where: { groupId: mine.groupId, userId, joined: true }, data: { role: 'OWNER' } });
      if (!from.count || !to.count) throw new Error('transfer-rejected');
      return true;
    })
    .catch((error) => {
      if (error.message === 'transfer-rejected') return false;
      throw error;
    });
  return moved ? res.json({}) : fail(res, 409, 'Ownership could not be transferred to that member.');
}));
===== END FILE: src/routes/social.ts =====

===== BEGIN FILE: tests/StudyGroups.test.tsx =====
// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StudyGroups } from '../src/components/StudyGroups';

const reply = (body: object, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('StudyGroups', () => {
  it('shows loading, then empty states', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply({ friendCode: 'abc123abc123', friends: [], groups: [] })));
    render(<StudyGroups />);
    expect(screen.getByRole('status').textContent).toContain('Loading');
    await screen.findByText('You are not in a group yet.');
    await screen.findByText('No friends yet. Share your code.');
  });
  it('shows an error and retries', async () => {
    const fetch = vi.fn(() => reply({ friendCode: 'abc123abc123', friends: [], groups: [] }));
    fetch.mockImplementationOnce(() => reply({ error: 'Down for a moment.' }, 500));
    vi.stubGlobal('fetch', fetch);
    render(<StudyGroups />);
    fireEvent.click(await screen.findByText('Retry'));
    await screen.findByText('You are not in a group yet.');
  });
  it('lists blocked learners and unblocks', async () => {
    const fetch = vi.fn((_url: string, _init?: RequestInit) => reply({ friendCode: 'abc123abc123', friends: [], groups: [], blocked: [{ id: 'u1', name: 'Ben' }] }));
    vi.stubGlobal('fetch', fetch);
    render(<StudyGroups />);
    fireEvent.click(await screen.findByText('Unblock'));
    expect(fetch.mock.calls.some(([url, init]) => url === '/api/social/blocks/u1' && init?.method === 'DELETE')).toBe(true);
  });
});
===== END FILE: tests/StudyGroups.test.tsx =====

===== BEGIN FILE: tests/social.integration.test.ts =====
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
===== END FILE: tests/social.integration.test.ts =====
