# Kihon: reporting, Stage A
Write each of the 6 files to its path, replacing it completely.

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

## Reports (sign-in required)
`POST /api/reports {entityType: USER|GROUP|MESSAGE, targetId, reason, description?}` → 201, or 200 `{duplicate:true}` while an earlier report is open. 5 per 10 minutes. There is no endpoint for ordinary users to read reports.

## Migration 20261224020000_reports
Run `npm run db:deploy`. Adds only the `Report` table and its enums.
===== END FILE: docs/API.md =====

===== BEGIN FILE: prisma/migrations/20261224020000_reports/migration.sql =====
CREATE TYPE "ReportEntity" AS ENUM ('USER','GROUP','MESSAGE');
CREATE TYPE "ReportReason" AS ENUM ('HARASSMENT','SPAM','IMPERSONATION','INAPPROPRIATE','HATE','SUSPICIOUS','OTHER');
CREATE TYPE "ReportStatus" AS ENUM ('PENDING','UNDER_REVIEW','ACTIONED','DISMISSED');
CREATE TABLE "Report" ("id" TEXT NOT NULL,"reporterId" TEXT NOT NULL,"entityType" "ReportEntity" NOT NULL,"targetKey" TEXT NOT NULL,"reportedUserId" TEXT,"reportedGroupId" TEXT,"reportedMessageId" INTEGER,"snapshot" VARCHAR(1000) NOT NULL,"reason" "ReportReason" NOT NULL,"description" VARCHAR(1000) NOT NULL DEFAULT '',"status" "ReportStatus" NOT NULL DEFAULT 'PENDING',"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"reviewedAt" TIMESTAMP(3),"reviewedById" TEXT,CONSTRAINT "Report_pkey" PRIMARY KEY ("id"));
CREATE INDEX "Report_status_createdAt_idx" ON "Report"("status","createdAt");
CREATE INDEX "Report_reportedUserId_idx" ON "Report"("reportedUserId");
CREATE UNIQUE INDEX "Report_one_open_per_target_key" ON "Report"("reporterId","targetKey") WHERE "status" IN ('PENDING','UNDER_REVIEW');
ALTER TABLE "Report" ADD CONSTRAINT "Report_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Report" ADD CONSTRAINT "Report_reportedUserId_fkey" FOREIGN KEY ("reportedUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Report" ADD CONSTRAINT "Report_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Report" ADD CONSTRAINT "Report_reportedGroupId_fkey" FOREIGN KEY ("reportedGroupId") REFERENCES "StudyGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Report" ADD CONSTRAINT "Report_reportedMessageId_fkey" FOREIGN KEY ("reportedMessageId") REFERENCES "GroupMessage"("id") ON DELETE SET NULL ON UPDATE CASCADE;
===== END FILE: prisma/migrations/20261224020000_reports/migration.sql =====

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
  reportsMade     Report[]         @relation("reporter")
  reportsAgainst  Report[]         @relation("reported")
  reportsReviewed Report[]         @relation("reviewer")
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
  reports     Report[]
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

  reports   Report[]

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

enum ReportEntity {
  USER
  GROUP
  MESSAGE
}

enum ReportReason {
  HARASSMENT
  SPAM
  IMPERSONATION
  INAPPROPRIATE
  HATE
  SUSPICIOUS
  OTHER
}

enum ReportStatus {
  PENDING
  UNDER_REVIEW
  ACTIONED
  DISMISSED
}

model Report {
  id                String        @id @default(cuid())
  reporterId        String
  entityType        ReportEntity
  targetKey         String
  reportedUserId    String?
  reportedGroupId   String?
  reportedMessageId Int?
  snapshot          String        @db.VarChar(1000)
  reason            ReportReason
  description       String        @default("") @db.VarChar(1000)
  status            ReportStatus  @default(PENDING)
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @default(now()) @updatedAt
  reviewedAt        DateTime?
  reviewedById      String?
  reporter          User          @relation("reporter", fields: [reporterId], references: [id], onDelete: Cascade)
  reportedUser      User?         @relation("reported", fields: [reportedUserId], references: [id], onDelete: SetNull)
  reviewedBy        User?         @relation("reviewer", fields: [reviewedById], references: [id], onDelete: SetNull)
  reportedGroup     StudyGroup?   @relation(fields: [reportedGroupId], references: [id], onDelete: SetNull)
  reportedMessage   GroupMessage? @relation(fields: [reportedMessageId], references: [id], onDelete: SetNull)

  @@index([status, createdAt])
  @@index([reportedUserId])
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
import { reportsRouter } from './src/routes/reports';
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
const requireDatabase: express.RequestHandler = (_req, res, next) => {
  if (!process.env.DATABASE_URL) {
    res.status(503).json({
      error: 'Database is not configured. Set DATABASE_URL in Settings > Secrets to enable accounts and saved data.',
    });
    return;
  }
  next();
};
app.use('/api/auth', requireDatabase, authRouter);
app.use('/api/onboarding', requireDatabase, onboardingRouter);
app.use('/api/paths', requireDatabase, pathsRouter);
app.use('/api/social', requireDatabase, socialRouter);
app.use('/api/reports', requireDatabase, reportsRouter);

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

app.post('/api/sensei', requireSameOrigin, requireDatabase, requireAuth, rateLimit({ windowMs: 60 * 1000, limit: 15, message: { error: 'Too many questions. Please wait a minute.' } }), async (req, res) => {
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
  if (missing.length) {
    if (production) throw new Error(`Missing environment variables: ${missing.join(', ')}`);
    console.warn(`[server] Missing environment variables (${missing.join(', ')}). Database-backed API routes will return 503 until configured.`);
  }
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

===== BEGIN FILE: src/routes/reports.ts =====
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
===== END FILE: src/routes/reports.ts =====

===== BEGIN FILE: tests/reports.integration.test.ts =====
import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../server';
import { authStore } from '../src/routes/auth';
import { prisma } from '../src/lib/prisma';

beforeEach(async () => {
  await authStore.resetAll();
  await prisma.report.deleteMany();
  await prisma.studyGroup.deleteMany();
  await prisma.user.deleteMany();
});

async function learner(name: string) {
  const res = await request(app).post('/api/auth/register').send({ name, email: `${name}@example.com`, password: 'a-strong-test-password' });
  const cookie = res.headers['set-cookie'][0];
  return {
    id: res.body.user.id as string,
    report: (body: object) => request(app).post('/api/reports').set('Cookie', cookie).send(body),
  };
}

async function scene() {
  const [aki, ben, cho] = [await learner('aki'), await learner('ben'), await learner('cho')];
  const group = await prisma.studyGroup.create({
    data: { name: 'Circle', description: '', level: 'N5', members: { create: [{ userId: aki.id, role: 'OWNER', joined: true }, { userId: ben.id, joined: true }] } },
  });
  const message = await prisma.groupMessage.create({ data: { groupId: group.id, userId: ben.id, body: 'rude words' } });
  return { aki, ben, cho, group, message };
}

describe('reporting', () => {
  it('requires sign-in', async () => {
    expect((await request(app).post('/api/reports').send({})).status).toBe(401);
  });

  it('stores user, group and message reports without revealing anything back', async () => {
    const { aki, ben, group, message } = await scene();
    const responses = [
      await aki.report({ entityType: 'USER', targetId: ben.id, reason: 'SPAM' }),
      await aki.report({ entityType: 'GROUP', targetId: group.id, reason: 'SUSPICIOUS' }),
      await aki.report({ entityType: 'MESSAGE', targetId: message.id, reason: 'HATE', description: 'details' }),
    ];
    expect(responses.map((r) => r.status)).toEqual([201, 201, 201]);
    expect(responses[0].body).toEqual({ received: true, duplicate: false });
    expect(await prisma.report.findFirst({ where: { entityType: 'MESSAGE' } })).toMatchObject({ reporterId: aki.id, reportedUserId: ben.id, snapshot: 'rude words', status: 'PENDING' });
  });

  it('hides targets the reporter cannot see', async () => {
    const { ben, cho, group, message } = await scene();
    for (const body of [
      { entityType: 'USER', targetId: ben.id, reason: 'SPAM' },
      { entityType: 'GROUP', targetId: group.id, reason: 'SPAM' },
      { entityType: 'MESSAGE', targetId: message.id, reason: 'SPAM' },
    ]) expect((await cho.report(body)).status).toBe(404);
  });

  it('rejects self-reports, wrong reasons and bad input', async () => {
    const { aki, ben, message } = await scene();
    expect((await aki.report({ entityType: 'USER', targetId: aki.id, reason: 'SPAM' })).status).toBe(400);
    expect((await ben.report({ entityType: 'MESSAGE', targetId: message.id, reason: 'SPAM' })).status).toBe(400);
    expect((await aki.report({ entityType: 'USER', targetId: ben.id, reason: 'HATE' })).status).toBe(400);
    expect((await aki.report({ entityType: 'PLANET', targetId: ben.id, reason: 'SPAM' })).status).toBe(400);
    expect(await prisma.report.count()).toBe(0);
  });

  it('keeps one open report for simultaneous duplicates, then rate limits', async () => {
    const { aki, ben } = await scene();
    const body = { entityType: 'USER', targetId: ben.id, reason: 'SPAM' };
    const both = await Promise.all([aki.report(body), aki.report(body)]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 201]);
    expect(await prisma.report.count()).toBe(1);
    for (let i = 0; i < 3; i++) await aki.report(body);
    expect((await aki.report(body)).status).toBe(429);
  });

  it('keeps the evidence after the group is deleted', async () => {
    const { aki, group, message } = await scene();
    await aki.report({ entityType: 'MESSAGE', targetId: message.id, reason: 'HATE' });
    await prisma.studyGroup.delete({ where: { id: group.id } });
    expect(await prisma.report.findFirst()).toMatchObject({ reportedMessageId: null, reportedGroupId: null, snapshot: 'rude words' });
  });
});
===== END FILE: tests/reports.integration.test.ts =====
