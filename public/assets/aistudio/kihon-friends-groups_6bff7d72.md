# Kihon: friends and study groups
Write each of the 9 files below to its path in the repo root, replacing it completely. Change nothing else.

- docs/API.md
- prisma/migrations/20261224000000_friends_groups/migration.sql
- prisma/schema.prisma
- server.ts
- src/components/StudyGroups.tsx
- src/pages/CommunityHub.tsx
- src/routes/social.ts
- tests/StudyGroups.test.tsx
- tests/social.integration.test.ts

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
`GET /me` · `POST /friends {code}` · `PATCH|DELETE /friends/:id` · `POST /groups {name,level,description?}` · `GET /groups/:id` · `POST /groups/:id/invites {userId}` · `POST /groups/:id/respond {accept}` · `PATCH|DELETE /groups/:id/members/:userId` · `GET /groups/:id/messages?before=` · `POST /groups/:id/messages {body}`
===== END FILE: docs/API.md =====

===== BEGIN FILE: prisma/migrations/20261224000000_friends_groups/migration.sql =====
ALTER TABLE "User" ADD COLUMN "friendCode" TEXT NOT NULL DEFAULT substr(md5((random())::text), 1, 12);
CREATE UNIQUE INDEX "User_friendCode_key" ON "User"("friendCode");
CREATE TYPE "GroupRole" AS ENUM ('OWNER','ADMIN','MEMBER');
CREATE TABLE "Friendship" ("id" TEXT NOT NULL,"aId" TEXT NOT NULL,"bId" TEXT NOT NULL,"requesterId" TEXT NOT NULL,"accepted" BOOLEAN NOT NULL DEFAULT false,CONSTRAINT "Friendship_pkey" PRIMARY KEY ("id"),CONSTRAINT "Friendship_order_check" CHECK ("aId" < "bId"));
CREATE UNIQUE INDEX "Friendship_aId_bId_key" ON "Friendship"("aId","bId");
CREATE INDEX "Friendship_bId_idx" ON "Friendship"("bId");
CREATE TABLE "StudyGroup" ("id" TEXT NOT NULL,"name" VARCHAR(60) NOT NULL,"description" VARCHAR(300) NOT NULL,"level" "JLPTLevel" NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "StudyGroup_pkey" PRIMARY KEY ("id"));
CREATE TABLE "GroupMember" ("groupId" TEXT NOT NULL,"userId" TEXT NOT NULL,"role" "GroupRole" NOT NULL DEFAULT 'MEMBER',"joined" BOOLEAN NOT NULL DEFAULT false,CONSTRAINT "GroupMember_pkey" PRIMARY KEY ("groupId","userId"));
CREATE INDEX "GroupMember_userId_idx" ON "GroupMember"("userId");
CREATE TABLE "GroupMessage" ("id" SERIAL NOT NULL,"groupId" TEXT NOT NULL,"userId" TEXT NOT NULL,"body" VARCHAR(1000) NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "GroupMessage_pkey" PRIMARY KEY ("id"));
CREATE INDEX "GroupMessage_groupId_id_idx" ON "GroupMessage"("groupId","id");
ALTER TABLE "Friendship" ADD CONSTRAINT "Friendship_aId_fkey" FOREIGN KEY ("aId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Friendship" ADD CONSTRAINT "Friendship_bId_fkey" FOREIGN KEY ("bId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GroupMember" ADD CONSTRAINT "GroupMember_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "StudyGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GroupMember" ADD CONSTRAINT "GroupMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GroupMessage" ADD CONSTRAINT "GroupMessage_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "StudyGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GroupMessage" ADD CONSTRAINT "GroupMessage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
===== END FILE: prisma/migrations/20261224000000_friends_groups/migration.sql =====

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
===== END FILE: prisma/schema.prisma =====

===== BEGIN FILE: server.ts =====
import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import { authRouter } from './src/routes/auth';
import { onboardingRouter } from './src/routes/onboarding';
import { pathsRouter } from './src/routes/paths';
import { socialRouter } from './src/routes/social';
import { rateLimit } from 'express-rate-limit';
import { requireAuth, requireSameOrigin } from './src/auth/middleware';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';


export const app = express();
app.disable('x-powered-by');
// Set TRUST_PROXY=1 behind one reverse proxy so rate limits see real client IPs.
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  if (req.path.startsWith('/api/')) res.set('Cache-Control', 'no-store');
  next();
});
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use('/api/auth', authRouter);
app.use('/api/onboarding', onboardingRouter);
app.use('/api/paths', pathsRouter);
app.use('/api/social', socialRouter);

const PORT = Number(process.env.PORT) || 3000;

let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return geminiClient;
}

const senseiResponseSchema = {
  type: 'object',
  properties: {
    badge: {
      type: 'string',
      description: 'Short category label such as "Grammar + Pitch Accent" or "Keigo Register".',
    },
    summary: {
      type: 'string',
      description: 'Clear, concise 1-3 sentence explanation answering the learner question.',
    },
    cards: {
      type: 'array',
      description: '0 to 2 focused comparison or example breakdown cards.',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          explanation: { type: 'string' },
          exampleJp: { type: 'string' },
          exampleEn: { type: 'string' },
        },
        required: ['title', 'explanation', 'exampleJp', 'exampleEn'],
      },
    },
    pitchAccent: {
      type: 'object',
      description: 'Optional pitch accent note if a Japanese word is relevant.',
      properties: {
        word: { type: 'string' },
        reading: { type: 'string' },
        patternName: { type: 'string' },
        moraPattern: { type: 'string' },
        note: { type: 'string' },
      },
      required: ['word', 'reading', 'patternName', 'moraPattern', 'note'],
    },
  },
  required: ['badge', 'summary', 'cards'],
};

app.post('/api/sensei', requireSameOrigin, requireAuth, rateLimit({ windowMs: 60 * 1000, limit: 15, message: { error: 'Too many questions. Please wait a minute.' } }), async (req, res) => {
  const question = typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 1000) : '';
  const level = typeof req.body?.level === 'string' ? req.body.level.trim().slice(0, 20) : 'JLPT N4';
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];

  if (!question) {
    res.status(400).json({ error: 'Please enter a Japanese language question.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'AI Sensei needs a configured GEMINI_API_KEY in Settings > Secrets to generate live explanations.',
    });
    return;
  }

  try {
    const contextText = history
      .filter((m: unknown): m is { role: string; text: string } => {
        if (!m || typeof m !== 'object') return false;
        const r = m as { role?: unknown; text?: unknown };
        return typeof r.role === 'string' && typeof r.text === 'string';
      })
      .map((m: { role: string; text: string }) => `${m.role === 'user' ? 'Learner' : 'Sensei'}: ${m.text.slice(0, 1000)}`)
      .join('\n');

    const prompt = contextText
      ? `Recent conversation:\n${contextText}\n\nLearner question (${level} context): ${question}`
      : `Learner question (${level} context): ${question}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You are AI Sensei (先生), a warm, precise Japanese language tutor inside Nihongo Journey. Tailor explanations to the learner JLPT level. Explain nuance, register (casual vs polite vs keigo), particles, kanji breakdowns, and Tokyo pitch accent clearly. Always return valid JSON matching the requested schema. Include 1-2 helpful comparison or example cards with natural Japanese (kanji + kana) and English translations. Include pitchAccent whenever a Japanese word or verb is central to the answer.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: senseiResponseSchema,
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'AI Sensei returned an empty response. Please try again.' });
      return;
    }

    const parsed = JSON.parse(raw);
    res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to reach AI Sensei right now.';
    console.error('[api/sensei] error:', message);
    res.status(500).json({ error: 'AI Sensei request failed. Please try again.' });
  }
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found.' });
});
app.use((err: Error & { status?: number }, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = err.status && err.status < 500 ? err.status : 500;
  if (status === 500) console.error('[server]', err.message);
  res.status(status).json({ error: status === 500 ? 'Something went wrong. Please try again.' : 'Invalid request body.' });
});

async function startServer() {
  const production = process.env.NODE_ENV === 'production';
  const missing = ['DATABASE_URL', ...(production ? ['APP_ORIGIN'] : [])].filter((key) => !process.env[key]);
  if (missing.length) throw new Error(`Missing environment variables: ${missing.join(', ')}`);
  if (production && !fs.existsSync(path.resolve('dist/index.html'))) throw new Error('Run "npm run build" first.');
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nihongo Journey server running on http://localhost:${PORT}`);
  });
}

if (process.env.NODE_ENV !== 'test') {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
===== END FILE: server.ts =====

===== BEGIN FILE: src/components/StudyGroups.tsx =====
import { useCallback, useEffect, useState, type FormEvent } from 'react';

type Overview = {
  friendCode: string;
  friends: Array<{ id: string; name: string; linkId: string; status: 'friend' | 'sent' | 'received' }>;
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
  const [openId, setOpenId] = useState('');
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
      await load();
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
            </span>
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
                  {m.role !== 'OWNER' && (m.id === group.myId || group.myRole === 'OWNER' || (group.myRole === 'ADMIN' && m.role === 'MEMBER')) && (
                    <button type="button" className={button} onClick={() => act(() => call(`/groups/${group.id}/members/${m.id}`, 'DELETE'))}>
                      {m.id === group.myId ? 'Leave' : 'Remove'}
                    </button>
                  )}
                </span>
              </div>
            ))}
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

===== BEGIN FILE: src/pages/CommunityHub.tsx =====
import { type FormEvent, useState } from 'react';
import { StudyGroups } from '../components/StudyGroups';
import { Mic, MicOff, Send, Video, X } from 'lucide-react';
import type { RouteId, UserProfile } from '../types';
import { DESIGN_IMAGES } from '../data/nihongoData';
import { SafeImage } from '../components/SafeImage';

interface CommunityHubProps {
  user: UserProfile;
  onNavigate: (route: RouteId) => void;
}

const DISCUSSION_POSTS = [
  { author: 'Kenji T.', time: '2h ago', text: 'In Tokyo standard pitch, 食べる (たべる) drops after べ (L-H-L). In parts of Kansai you will hear a flatter contour.' },
  { author: 'Clara L.', time: '1h ago', text: 'Grouping ichidan vs godan verbs by dictionary pitch made shadowing Kyoto station dialogues click!' },
];

export function CommunityHub({ user, onNavigate }: CommunityHubProps) {
  const [inRoom, setInRoom] = useState(false);
  const [videoMode, setVideoMode] = useState(false);
  const [muted, setMuted] = useState(true);
  const [joinedGroup, setJoinedGroup] = useState(true);
  const [showMsgModal, setShowMsgModal] = useState(false);
  const [msgText, setMsgText] = useState('');
  const [sentMessages, setSentMessages] = useState<string[]>([]);
  const [showThread, setShowThread] = useState(false);

  const handleSendPartnerMsg = (e: FormEvent) => {
    e.preventDefault();
    const t = msgText.trim();
    if (!t) return;
    setSentMessages((prev) => [...prev, t]);
    setMsgText('');
  };

  return (
    <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8">
      <StudyGroups />

      {/* Live Voice & Video Rooms Stage */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-sky-blue text-ink-black border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-2.5 py-1 bg-pure-white border border-ink-black rounded-sm font-label text-label-sm tracking-wide">
              Live Voice Stage · 会話ルーム
            </span>
            <span className="px-2.5 py-1 bg-matcha-green border border-ink-black rounded-sm font-label text-label-sm">
              {videoMode ? 'Video Mode Preview' : 'Demo Audio Preview'}
            </span>
          </div>

          <div>
            <h1 className="font-headline text-headline-lg text-ink-black text-balance mb-1">
              Kyoto Izakaya Ordering &amp; Polite Requests
            </h1>
            <p className="font-body text-body-md text-ink-black">
              Hosted by Kenji Takahashi · JLPT {user.level} · {inRoom ? 7 : 6} speakers active
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setInRoom((v) => !v)}
              className={`px-6 py-2.5 rounded-sm font-label text-label-lg transition-colors ${
                inRoom
                  ? 'bg-light-primary text-pure-white'
                  : 'bg-deep-indigo text-pure-white hover:opacity-90'
              }`}
            >
              {inRoom ? 'Leave Voice Room' : 'Join Voice Room'}
            </button>
            <button
              type="button"
              onClick={() => setVideoMode((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-pure-white border border-ink-black rounded-sm font-label text-label-md hover:bg-washi-white"
            >
              <Video className="w-4 h-4" aria-hidden="true" />
              <span>{videoMode ? 'Switch to Audio Mode' : 'Switch to Video Mode'}</span>
            </button>
            {inRoom && (
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-golden-sand border border-ink-black rounded-sm font-label text-label-md"
              >
                {muted ? (
                  <MicOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Mic className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{muted ? 'Unmute Mic' : 'Mute Mic'}</span>
              </button>
            )}
          </div>

          {inRoom && (
            <p className="font-body text-body-sm text-ink-black">
              Connected to simulated {videoMode ? 'video' : 'voice'} stage (mic{' '}
              {muted ? 'muted' : 'active'}).
            </p>
          )}
        </div>

        {/* Language Partner Highlight */}
        <div className="lg:col-span-4 bg-sakura-pink text-ink-black border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-4">
            <SafeImage
              src={DESIGN_IMAGES.avatarKenji}
              alt="Kenji Takahashi"
              fallbackKanji="健"
              className="w-12 h-12 rounded-full object-cover border border-ink-black shrink-0"
            />
            <div>
              <span className="font-label text-label-sm tracking-wide">
                Native Partner · 言語交換
              </span>
              <h2 className="font-title text-title-lg text-ink-black">Kenji Takahashi</h2>
              <p className="font-body text-body-sm text-ink-black">
                Kyoto · Native JP · Learning EN
              </p>
            </div>
          </div>
          <p className="font-body text-body-sm text-ink-black">
            &ldquo;Happy to review your N4 writing journal or practice Kansai-ben!&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setShowMsgModal(true)}
            className="px-4 py-2 bg-ink-black text-pure-white rounded-sm font-label text-label-md hover:opacity-90"
          >
            Send Partner Message
          </button>
        </div>
      </section>

      {/* Study Groups & Discussions Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <article className="bg-pure-white border border-ink-black rounded-lg p-6 flex flex-col justify-between gap-4">
          <div>
            <span className="px-2 py-1 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm tracking-wide">
              Study Group
            </span>
            <h3 className="font-title text-title-md text-ink-black mt-3 mb-1">
              N4 Autumn Cohort · 東京組
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {joinedGroup ? 19 : 18} members · Weekly mock exam review every Sunday.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setJoinedGroup((j) => !j)}
            className={`self-start font-label text-label-sm hover:underline ${
              joinedGroup ? 'text-light-primary' : 'text-deep-indigo'
            }`}
          >
            {joinedGroup ? 'Joined · Active' : 'Join Cohort →'}
          </button>
        </article>

        <article className="bg-pure-white border border-ink-black rounded-lg p-6 flex flex-col justify-between gap-4">
          <div>
            <span className="px-2 py-1 bg-matcha-green text-ink-black rounded-sm font-label text-label-sm tracking-wide">
              Discussion
            </span>
            <h3 className="font-title text-title-md text-ink-black mt-3 mb-1">
              Pitch Accent Tips for Verbs
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              24 replies · Comparing Tokyo standard vs. Osaka pitch.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowThread((v) => !v)}
            className="self-start font-label text-label-sm text-deep-indigo hover:underline"
          >
            {showThread ? 'Hide Thread' : 'Open Thread →'}
          </button>
        </article>

        <article className="bg-deep-indigo text-pure-white border border-ink-black rounded-lg p-6 flex flex-col justify-between gap-4">
          <div>
            <span className="px-2 py-1 bg-sakura-pink text-ink-black rounded-sm font-label text-label-sm tracking-wide">
              Leaderboard
            </span>
            <h3 className="font-title text-title-md text-pure-white mt-3 mb-1">
              Weekly Study Challenge
            </h3>
            <p className="font-body text-body-sm text-washi-white">
              You are #4 in N4 Kyoto Circle ({user.xp.toLocaleString()} XP this week).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="self-start font-label text-label-sm text-golden-sand hover:underline"
          >
            View Achievements →
          </button>
        </article>
      </section>

      {showThread && (
        <section className="bg-pure-white border border-ink-black rounded-lg p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-hairline">
            <h3 className="font-headline text-headline-sm text-ink-black">
              Thread: Pitch Accent Tips for Verbs
            </h3>
            <button
              type="button"
              onClick={() => setShowThread(false)}
              className="text-ink-black hover:text-light-primary"
              aria-label="Close thread"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-col gap-3">
            {DISCUSSION_POSTS.map((p) => (
              <div key={p.author} className="p-4 bg-washi-white border border-ink-black rounded-sm">
                <p className="font-label text-label-sm text-deep-indigo">
                  {p.author} · {p.time}
                </p>
                <p className="font-body text-body-md text-ink-black leading-relaxed mt-1">{p.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Partner Message Modal */}
      {showMsgModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="partner-modal-title"
          className="fixed inset-0 z-50 bg-ink-black/60 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-pure-white border border-ink-black rounded-lg p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-hairline">
              <h2 id="partner-modal-title" className="font-headline text-headline-sm text-ink-black">
                Message Kenji Takahashi
              </h2>
              <button
                type="button"
                onClick={() => setShowMsgModal(false)}
                aria-label="Close dialog"
                className="text-ink-black hover:text-light-primary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
              <div className="p-3 bg-sakura-pink/30 border border-ink-black rounded-sm font-body text-body-sm">
                こんにちは！いつでも日本語の練習をしましょう。
              </div>
              {sentMessages.map((m, i) => (
                <div
                  key={i}
                  className="self-end p-3 bg-golden-sand border border-ink-black rounded-sm font-body text-body-sm"
                >
                  {m}
                </div>
              ))}
            </div>

            <form onSubmit={handleSendPartnerMsg} className="flex gap-2">
              <input
                type="text"
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder="Write a note in Japanese or English..."
                className="flex-1 px-3 py-2 bg-washi-white border border-ink-black rounded-sm font-body text-body-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-4 py-2 bg-deep-indigo text-pure-white rounded-sm font-label text-label-sm"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
===== END FILE: src/pages/CommunityHub.tsx =====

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
===== END FILE: tests/social.integration.test.ts =====
