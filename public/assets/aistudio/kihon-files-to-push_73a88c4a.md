# Kihon files to push
Write each file below to the given path in the repo root, replacing it completely. Change nothing else.
Files here: 30. package-lock.json is supplied separately.

- .env.example
- SETUP.md
- docs/API.md
- package.json
- prisma/migrations/20261223000000_auth_onboarding/migration.sql
- prisma/migrations/20261223010000_integrity_checks/migration.sql
- prisma/migrations/20261223020000_learning_paths/migration.sql
- prisma/migrations/migration_lock.toml
- prisma/schema.prisma
- server.ts
- src/App.tsx
- src/auth/middleware.ts
- src/auth/password.ts
- src/auth/session.ts
- src/auth/userDto.ts
- src/auth/validation.ts
- src/data/nihongoData.ts
- src/lib/authApi.ts
- src/lib/prisma.ts
- src/pages/AuthOnboarding.tsx
- src/pages/LearningPaths.tsx
- src/pages/ProgressSettings.tsx
- src/routes/auth.ts
- src/routes/onboarding.ts
- src/routes/paths.ts
- src/services/paths.ts
- tests/LearningPaths.test.tsx
- tests/auth.integration.test.ts
- tests/paths.integration.test.ts
- vitest.config.ts

===== BEGIN FILE: .env.example =====
# GEMINI_API_KEY: Required for Gemini AI API calls.
# AI Studio automatically injects this at runtime from user secrets.
# Users configure this via the Secrets panel in the AI Studio UI.
GEMINI_API_KEY="MY_GEMINI_API_KEY"

# APP_URL: The URL where this applet is hosted.
# AI Studio automatically injects this at runtime with the Cloud Run service URL.
# Used for self-referential links, OAuth callbacks, and API endpoints.
APP_URL="MY_APP_URL"

# PostgreSQL (required)
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/kihon"
# Separate throwaway database: tests delete all its rows.
TEST_DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/kihon_test"
APP_ORIGIN="http://localhost:3000"
# Set to 1 only behind a single reverse proxy.
# TRUST_PROXY=1
===== END FILE: .env.example =====

===== BEGIN FILE: SETUP.md =====
# Kihon setup

Needs Node 22+ and PostgreSQL 14+.

## Local
1. Create two databases: `kihon` and `kihon_test`.
2. Copy `.env.example` to `.env` and fill it in. The test database name must differ: **tests delete all its rows**.
3. `npm ci`
4. `npm run db:deploy`, then run it again with `DATABASE_URL` set to the test database.
5. `npm test && npm run lint && npm run build`
6. `npm run dev` and open http://localhost:3000 (not 127.0.0.1).

## Production
Set `DATABASE_URL` and `APP_ORIGIN` (exact https origin), then `npm ci`, `npm run build`, `npm run db:deploy`, `npm start`.
Serve over HTTPS (the session cookie is `Secure`). Behind one reverse proxy set `TRUST_PROXY=1`.

## Existing database from the previous delivery
`npm run db:deploy` adds the new integrity checks. If you applied SQL by hand, first run
`npx prisma migrate resolve --applied 20261223000000_auth_onboarding`.

## Not verified
`prisma migrate deploy` could not run in the audit sandbox (engine download blocked). The SQL files were applied with `psql`.

## Learning Paths migration
`npm run db:deploy` adds two tables and the five paths. It only adds; existing users are untouched.
===== END FILE: SETUP.md =====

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
===== END FILE: docs/API.md =====

===== BEGIN FILE: package.json =====
{
  "name": "react-example",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx server.ts",
    "start": "NODE_ENV=production tsx server.ts",
    "db:generate": "prisma generate",
    "db:deploy": "prisma migrate deploy",
    "test": "vitest run",
    "postinstall": "prisma generate",
    "build": "vite build",
    "preview": "vite preview",
    "clean": "rm -rf dist server.js",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@google/genai": "^2.4.0",
    "@prisma/adapter-pg": "^6.19.3",
    "@prisma/client": "^6.19.3",
    "@tailwindcss/vite": "^4.3.3",
    "@vitejs/plugin-react": "^6.1.1",
    "argon2": "^0.45.3",
    "cookie-parser": "^1.4.7",
    "dotenv": "^17.2.3",
    "express": "^4.21.2",
    "express-rate-limit": "^8.7.6",
    "lucide-react": "^0.546.0",
    "pg": "^8.23.1",
    "prisma": "^6.19.3",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "tsx": "^4.21.0",
    "vite": "^8.3.0",
    "zod": "^4.6.7"
  },
  "devDependencies": {
    "@testing-library/dom": "^10.4.2",
    "@testing-library/react": "^16.3.3",
    "@types/cookie-parser": "^1.4.10",
    "@types/express": "^4.17.21",
    "@types/node": "^22.14.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "@types/supertest": "^7.2.1",
    "autoprefixer": "^10.4.21",
    "esbuild": "^0.28.0",
    "jsdom": "^31.3.0",
    "supertest": "^7.3.2",
    "tailwindcss": "^4.3.3",
    "typescript": "^7.0.2",
    "vitest": "^5.1.2"
  },
  "overrides": {
    "deepmerge-ts": "^8.0.0",
    "effect": "^3.22.1"
  }
}
===== END FILE: package.json =====

===== BEGIN FILE: prisma/migrations/20261223000000_auth_onboarding/migration.sql =====
CREATE TYPE "UserRole" AS ENUM ('USER','ADMIN');
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE','SUSPENDED');
CREATE TYPE "JLPTLevel" AS ENUM ('N5','N4','N3','N2','N1');
CREATE TABLE "User" ("id" TEXT NOT NULL,"email" VARCHAR(254) NOT NULL,"passwordHash" TEXT NOT NULL,"role" "UserRole" NOT NULL DEFAULT 'USER',"status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',"emailVerifiedAt" TIMESTAMP(3),"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "User_pkey" PRIMARY KEY ("id"));
CREATE TABLE "LearnerProfile" ("id" TEXT NOT NULL,"userId" TEXT NOT NULL,"displayName" VARCHAR(80) NOT NULL,"currentLevel" "JLPTLevel" NOT NULL DEFAULT 'N5',"targetLevel" "JLPTLevel" NOT NULL DEFAULT 'N5',"dailyMinutesGoal" INTEGER NOT NULL DEFAULT 30,"paceLabel" TEXT NOT NULL DEFAULT '30 min · Steady',"dailyReminder" BOOLEAN NOT NULL DEFAULT true,"voiceRoomAlerts" BOOLEAN NOT NULL DEFAULT true,"onboardingCompletedAt" TIMESTAMP(3),"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "LearnerProfile_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Session" ("id" TEXT NOT NULL,"tokenHash" TEXT NOT NULL,"userId" TEXT NOT NULL,"expiresAt" TIMESTAMP(3) NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "Session_pkey" PRIMARY KEY ("id"));
CREATE TABLE "PlacementAttempt" ("id" TEXT NOT NULL,"userId" TEXT NOT NULL,"score" INTEGER NOT NULL,"totalQuestions" INTEGER NOT NULL,"recommendedLevel" "JLPTLevel" NOT NULL,"answers" JSONB NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "PlacementAttempt_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_createdAt_idx" ON "User"("createdAt");
CREATE UNIQUE INDEX "LearnerProfile_userId_key" ON "LearnerProfile"("userId");
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");
CREATE INDEX "Session_userId_idx" ON "Session"("userId");
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");
CREATE INDEX "PlacementAttempt_userId_createdAt_idx" ON "PlacementAttempt"("userId","createdAt");
ALTER TABLE "LearnerProfile" ADD CONSTRAINT "LearnerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PlacementAttempt" ADD CONSTRAINT "PlacementAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
===== END FILE: prisma/migrations/20261223000000_auth_onboarding/migration.sql =====

===== BEGIN FILE: prisma/migrations/20261223010000_integrity_checks/migration.sql =====
ALTER TABLE "User" ADD CONSTRAINT "User_email_lowercase_check" CHECK ("email" = lower("email"));
ALTER TABLE "LearnerProfile" ADD CONSTRAINT "LearnerProfile_minutes_check" CHECK ("dailyMinutesGoal" BETWEEN 5 AND 240);
ALTER TABLE "PlacementAttempt" ADD CONSTRAINT "PlacementAttempt_score_check" CHECK ("score" >= 0 AND "score" <= "totalQuestions");
===== END FILE: prisma/migrations/20261223010000_integrity_checks/migration.sql =====

===== BEGIN FILE: prisma/migrations/20261223020000_learning_paths/migration.sql =====
CREATE TABLE "LearningPath" ("level" "JLPTLevel" NOT NULL,"content" JSONB NOT NULL,CONSTRAINT "LearningPath_pkey" PRIMARY KEY ("level"));
CREATE TABLE "PathEnrollment" ("userId" TEXT NOT NULL,"level" "JLPTLevel" NOT NULL,"startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "PathEnrollment_pkey" PRIMARY KEY ("userId","level"));
ALTER TABLE "PathEnrollment" ADD CONSTRAINT "PathEnrollment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PathEnrollment" ADD CONSTRAINT "PathEnrollment_level_fkey" FOREIGN KEY ("level") REFERENCES "LearningPath"("level") ON DELETE RESTRICT ON UPDATE CASCADE;
INSERT INTO "LearningPath" ("level","content") VALUES ('N5', '{"level":"N5","tabLabel":"N5 Beginner","badge":"JLPT N5 · 入門","badgeBg":"bg-matcha-green","badgeText":"text-ink-black","title":"Foundation & Everyday Japanese","kanji":"103","vocab":"800","grammar":"65","duration":"12 Weeks","objectives":"Master Hiragana and Katakana, introduce yourself politely, ask for directions, order food, and read simple sentences written with basic kanji.","reading":"Slow-paced daily dialogues with furigana support, short restaurant menus, train signs, and 45-minute mock comprehension drills.","prereq":"Prerequisite: None (starts with Hiragana & Katakana Studio).","topics":["Particles は・が・を・に・で","ます / ません / ました","い & な Adjectives","〜てください Requests"],"exam":"Includes 3 full-length timed JLPT N5 mock exams (Language Knowledge + Listening) with instant weak-topic diagnostics.","next":"Pass the N5 benchmark (80%+) to unlock JLPT N4 Elementary and earn your Nihongo Journey N5 Completion Certificate."}');
INSERT INTO "LearningPath" ("level","content") VALUES ('N4', '{"level":"N4","tabLabel":"N4 Elementary","badge":"JLPT N4 · 初級","badgeBg":"bg-sky-blue","badgeText":"text-ink-black","title":"Conversational & Travel Fluency","kanji":"300","vocab":"1,500","grammar":"110","duration":"16 Weeks","objectives":"Navigate daily life in Japan, express intentions, give reasons, use plain vs. polite forms naturally, and read short multi-paragraph stories.","reading":"Natural-speed everyday conversations, Kyoto travel itineraries, email invitations, and 60-minute mock exams.","prereq":"Prerequisite: JLPT N5 or Placement Check score >= 75%.","topics":["Plain / Dictionary Form","〜てみる & 〜てしまう","Potential & Passive Verbs","〜そうに / 〜らしい"],"exam":"Includes 4 timed JLPT N4 mock exams with listening transcript review and AI Sensei error analysis.","next":"Complete N4 to bridge into intermediate JLPT N3 reading and unassisted conversation rooms."}');
INSERT INTO "LearningPath" ("level","content") VALUES ('N3', '{"level":"N3","tabLabel":"N3 Intermediate","badge":"JLPT N3 · 中級","badgeBg":"bg-golden-sand","badgeText":"text-ink-black","title":"Intermediate Reading & Nuance","kanji":"650","vocab":"3,750","grammar":"160","duration":"24 Weeks","objectives":"Read newspaper summaries, understand TV dialogue on familiar topics, and express nuanced opinions, regrets, and hypotheticals.","reading":"Contemporary Japanese essays, manga/magazine excerpts without full furigana, and natural-speed interviews.","prereq":"Prerequisite: JLPT N4 mastery.","topics":["Causative-Passive 〜させられる","Keigo Foundations (尊敬語・謙譲語)","〜わけにはいかない","Conjunctions & Discourse"],"exam":"Includes 4 full JLPT N3 mock exams with section-by-section pacing analytics.","next":"Advance to JLPT N2 Upper Intermediate for business Japanese and native media."}');
INSERT INTO "LearningPath" ("level","content") VALUES ('N2', '{"level":"N2","tabLabel":"N2 Upper Intermediate","badge":"JLPT N2 · 中上級","badgeBg":"bg-sakura-pink","badgeText":"text-ink-black","title":"Professional & Media Fluency","kanji":"1,000","vocab":"6,000","grammar":"195","duration":"28 Weeks","objectives":"Read editorials and critiques, follow fast-paced native discussions, and write structured business emails in appropriate Keigo.","reading":"Long-form journalism, workplace memos, radio podcasts, and abstract argumentation passages.","prereq":"Prerequisite: JLPT N3 mastery.","topics":["Formal Written 〜に際して","Business Keigo Registers","〜ざるを得ない","Complex Clause Embedding"],"exam":"Includes 5 full JLPT N2 timed mock exams calibrated to official scoring curves.","next":"Unlock JLPT N1 Advanced—the pinnacle of Japanese literary and professional mastery."}');
INSERT INTO "LearningPath" ("level","content") VALUES ('N1', '{"level":"N1","tabLabel":"N1 Advanced","badge":"JLPT N1 · 上級","badgeBg":"bg-light-primary","badgeText":"text-pure-white","title":"Native-Level Literary & Academic Mastery","kanji":"2,136","vocab":"10,000+","grammar":"220+","duration":"36 Weeks","objectives":"Comprehend complex literature, legal/academic prose, subtle irony, and nuanced spoken debates at full native speed.","reading":"Classical-influenced idioms, literary fiction, university lectures, and unscripted panel debates.","prereq":"Prerequisite: JLPT N2 mastery.","topics":["Literary 〜ごとき / 〜まじき","Classical Auxiliaries","Rhetorical Inversion","Nuanced Idiomatic Compounds"],"exam":"Includes 5 full JLPT N1 endurance mock exams with deep reading-speed telemetry.","next":"Graduate with the Nihongo Journey N1 Mastery Certificate and mentor newer learners in Community."}');
===== END FILE: prisma/migrations/20261223020000_learning_paths/migration.sql =====

===== BEGIN FILE: prisma/migrations/migration_lock.toml =====
provider = "postgresql"
===== END FILE: prisma/migrations/migration_lock.toml =====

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
===== END FILE: prisma/schema.prisma =====

===== BEGIN FILE: server.ts =====
import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import { authRouter } from './src/routes/auth';
import { onboardingRouter } from './src/routes/onboarding';
import { pathsRouter } from './src/routes/paths';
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

===== BEGIN FILE: src/App.tsx =====
import { useCallback, useEffect, useState } from 'react';
import type { JLPTLevel, KanjiTab, RouteId, UserProfile } from './types';
import { DEFAULT_USER_PROFILE } from './data/nihongoData';
import { authApi, toUserProfile, type AuthUser } from './lib/authApi';
import { PublicLayout } from './components/PublicLayout';
import { AppShell } from './components/AppShell';
import { PublicHome } from './pages/PublicHome';
import { LearningPaths } from './pages/LearningPaths';
import { AuthOnboarding } from './pages/AuthOnboarding';
import { AppDashboard } from './pages/AppDashboard';
import { KanaKanjiStudio } from './pages/KanaKanjiStudio';
import { type StudioMod, VocabGrammarStudio } from './pages/VocabGrammarStudio';
import { QuizArena } from './pages/QuizArena';
import { CommunityHub } from './pages/CommunityHub';
import { AISensei } from './pages/AISensei';
import { ProgressSettings } from './pages/ProgressSettings';
import { AdminConsole } from './pages/AdminConsole';

const STORAGE_USER_KEY = 'nihongo_journey_user_v1';
const STORAGE_TASKS_KEY = 'nihongo_journey_tasks_v1';

const PROTECTED: RouteId[] = ['dashboard', 'kanji', 'studio', 'quiz', 'community', 'sensei', 'settings', 'admin'];

const VALID_ROUTES: RouteId[] = [
  'home',
  'paths',
  'auth',
  'dashboard',
  'kanji',
  'studio',
  'quiz',
  'community',
  'sensei',
  'settings',
  'admin',
];

function parseHashRoute(): { route: RouteId; sub?: string } {
  if (typeof window === 'undefined') return { route: 'home' };
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'home' };
  const [r, sub] = raw.split('/');
  if (VALID_ROUTES.includes(r as RouteId)) {
    return { route: r as RouteId, sub };
  }
  return { route: 'home' };
}

function loadUserProfile(): UserProfile {
  try {
    const raw = window.localStorage.getItem(STORAGE_USER_KEY);
    if (raw) return { ...DEFAULT_USER_PROFILE, ...JSON.parse(raw) };
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_USER_PROFILE;
}

function loadCompletedTasks(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_TASKS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

export default function App() {
  const initial = parseHashRoute();
  const [route, setRoute] = useState<RouteId>(initial.route);
  const [authTab, setAuthTab] = useState<'register' | 'signin' | 'placement'>(
    initial.route === 'auth' &&
      (initial.sub === 'signin' || initial.sub === 'placement' || initial.sub === 'register')
      ? initial.sub
      : 'register',
  );
  const [kanjiTab, setKanjiTab] = useState<KanjiTab>(
    initial.route === 'kanji' &&
      (initial.sub === 'kana' || initial.sub === 'ime' || initial.sub === 'kanji')
      ? initial.sub
      : 'kanji',
  );
  const [selectedKanjiChar, setSelectedKanjiChar] = useState<string>('旅');
  const [studioMod, setStudioMod] = useState<StudioMod>(
    initial.route === 'studio' &&
      (initial.sub === 'vocab' ||
        initial.sub === 'grammar' ||
        initial.sub === 'listening' ||
        initial.sub === 'reading')
      ? initial.sub
      : 'vocab',
  );

  const [user, setUser] = useState<UserProfile>(() => loadUserProfile());
  const [completedTasks, setCompletedTasks] = useState<string[]>(() => loadCompletedTasks());

  const [account, setAccount] = useState<AuthUser | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const insideApp = account !== null;

  // Server data wins; local-only demo stats are kept only for the same account.
  const signIn = useCallback((next: AuthUser) => {
    setAccount(next);
    setUser((prev) => ({
      ...(prev.email === next.email ? prev : DEFAULT_USER_PROFILE),
      ...toUserProfile(next),
    }));
  }, []);

  useEffect(() => {
    authApi.me().then((r) => signIn(r.user)).catch(() => {}).finally(() => setSessionReady(true));
  }, [signIn]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage write errors
    }
  }, [user]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(completedTasks));
    } catch {
      // Ignore storage write errors
    }
  }, [completedTasks]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setRoute(parsed.route);
      if (parsed.route === 'kanji' && (parsed.sub === 'kana' || parsed.sub === 'ime' || parsed.sub === 'kanji')) {
        setKanjiTab(parsed.sub);
      }
      if (
        parsed.route === 'studio' &&
        (parsed.sub === 'vocab' ||
          parsed.sub === 'grammar' ||
          parsed.sub === 'listening' ||
          parsed.sub === 'reading')
      ) {
        setStudioMod(parsed.sub);
      }
      if (
        parsed.route === 'auth' &&
        (parsed.sub === 'signin' || parsed.sub === 'placement' || parsed.sub === 'register')
      ) {
        setAuthTab(parsed.sub);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('popstate', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onHashChange);
    };
  }, []);

  const navigate = useCallback((nextRoute: RouteId, sub?: string) => {
    setRoute(nextRoute);

    if (nextRoute === 'auth') {
      setAuthTab(sub === 'signin' || sub === 'placement' ? sub : 'register');
    } else if (nextRoute === 'kanji' && (sub === 'kana' || sub === 'ime' || sub === 'kanji')) {
      setKanjiTab(sub);
    } else if (
      nextRoute === 'studio' &&
      (sub === 'vocab' || sub === 'grammar' || sub === 'listening' || sub === 'reading')
    ) {
      setStudioMod(sub);
    }

    const nextHash =
      nextRoute === 'home' ? '' : sub && !['features', 'community', 'faq'].includes(sub) ? `#/${nextRoute}/${sub}` : `#/${nextRoute}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash || window.location.pathname);
    }
    if (!sub || !['features', 'community', 'faq'].includes(sub)) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || typeof data !== 'object' || data.type !== 'nihongo-nav') return;
      const nextRoute = data.route;
      if (typeof nextRoute !== 'string' || !VALID_ROUTES.includes(nextRoute as RouteId)) return;
      const sub = typeof data.sub === 'string' ? data.sub : undefined;
      navigate(nextRoute as RouteId, sub);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [navigate]);

  const updateUser = useCallback((updates: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updates }));
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      window.alert('Could not sign out. Please try again.');
      return;
    }
    setAccount(null);
    setUser(DEFAULT_USER_PROFILE);
    setCompletedTasks([]);
    navigate('home');
  }, [navigate]);

  const gainXp = useCallback((amount: number) => {
    setUser((prev) => ({ ...prev, xp: prev.xp + amount }));
  }, []);

  const toggleTask = useCallback((taskId: string) => {
    setCompletedTasks((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId],
    );
  }, []);

  const handleStartPath = useCallback(
    async (level: JLPTLevel) => {
      if (insideApp) {
        signIn((await authApi.startPath(level)).user);
        navigate('dashboard');
      } else {
        updateUser({ level });
        navigate('auth', 'register');
      }
    },
    [insideApp, navigate, signIn, updateUser],
  );

  const handleOpenKanjiTab = useCallback(
    (tab: KanjiTab) => {
      setKanjiTab(tab);
      navigate('kanji', tab);
    },
    [navigate],
  );

  const handleSelectKanjiFromSearch = useCallback((ch: string, tab: KanjiTab = 'kanji') => {
    setSelectedKanjiChar(ch);
    setKanjiTab(tab);
  }, []);

  const handleSaveOfflinePack = useCallback((packId: string) => {
    setUser((prev) =>
      prev.offlinePacks.includes(packId)
        ? prev
        : { ...prev, offlinePacks: [...prev.offlinePacks, packId] },
    );
  }, []);

  const handleResetWorkspace = useCallback(() => {
    setUser(DEFAULT_USER_PROFILE);
    setCompletedTasks([]);
    try {
      window.localStorage.removeItem(STORAGE_USER_KEY);
      window.localStorage.removeItem(STORAGE_TASKS_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  if (route !== 'home' && !sessionReady) {
    return <p role="status" className="p-8 font-body">Loading…</p>;
  }

  const needsSignIn = PROTECTED.includes(route) && !account;

  if (route === 'auth' || needsSignIn) {
    return (
      <AuthOnboarding
        initialTab={needsSignIn ? 'signin' : authTab}
        user={user}
        onSaveProfile={updateUser}
        onAuthenticated={signIn}
        signedIn={insideApp}
        onNavigate={navigate}
      />
    );
  }

  if (route === 'admin' && account?.role === 'ADMIN') {
    return <AdminConsole onNavigate={navigate} />;
  }

  if (route === 'home') {
    return <PublicHome />;
  }

  if (route === 'paths' && !insideApp) {
    return (
      <PublicLayout currentRoute={route} onNavigate={navigate}>
        <LearningPaths
          initialLevel="N5"
          insideApp={false}
          onStartPath={handleStartPath}
          onNavigate={navigate}
        />
      </PublicLayout>
    );
  }

  return (
    <AppShell
      currentRoute={route}
      user={user}
      onNavigate={navigate}
      onSelectKanjiFromSearch={handleSelectKanjiFromSearch}
    >
      {route === 'admin' && <p className="p-8 font-body">Admin access is required.</p>}
      {route === 'dashboard' && (
        <AppDashboard
          user={user}
          completedTasks={completedTasks}
          onToggleTask={toggleTask}
          onNavigate={navigate}
          onOpenKanjiTab={handleOpenKanjiTab}
        />
      )}
      {route === 'paths' && (
        <LearningPaths
          initialLevel={user.level}
          insideApp={true}
          onStartPath={handleStartPath}
          onNavigate={navigate}
        />
      )}
      {route === 'kanji' && (
        <KanaKanjiStudio
          initialTab={kanjiTab}
          initialKanjiChar={selectedKanjiChar}
          onSaveOfflinePack={handleSaveOfflinePack}
        />
      )}
      {route === 'studio' && <VocabGrammarStudio initialMod={studioMod} />}
      {route === 'quiz' && <QuizArena onOpenKanjiTab={handleOpenKanjiTab} onGainXp={gainXp} />}
      {route === 'community' && <CommunityHub user={user} onNavigate={navigate} />}
      {route === 'sensei' && <AISensei user={user} />}
      {route === 'settings' && (
        <ProgressSettings
          user={user}
          onUpdateUser={(updates) => {
            updateUser(updates);
            const { dailyReminder, voiceRoomAlerts } = updates;
            if (dailyReminder !== undefined || voiceRoomAlerts !== undefined) {
              authApi.updateProfile({ dailyReminder, voiceRoomAlerts }).catch(() => {
                window.alert('Could not save that setting.');
              });
            }
          }}
          onSignOut={signOut}
          onResetWorkspace={handleResetWorkspace}
        />
      )}
    </AppShell>
  );
}
===== END FILE: src/App.tsx =====

===== BEGIN FILE: src/auth/middleware.ts =====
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
===== END FILE: src/auth/middleware.ts =====

===== BEGIN FILE: src/auth/password.ts =====
import argon2 from 'argon2';

export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}
===== END FILE: src/auth/password.ts =====

===== BEGIN FILE: src/auth/session.ts =====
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
===== END FILE: src/auth/session.ts =====

===== BEGIN FILE: src/auth/userDto.ts =====
import type { User, LearnerProfile } from '@prisma/client';

type UserWithProfile = User & { profile: LearnerProfile | null };

export function toUserDto(user: UserWithProfile) {
  const profile = user.profile;
  return {
    id: user.id,
    name: profile?.displayName ?? '',
    email: user.email,
    level: profile?.currentLevel ?? 'N5',
    targetLevel: profile?.targetLevel ?? 'N5',
    dailyMinutesGoal: profile?.dailyMinutesGoal ?? 30,
    paceLabel: profile?.paceLabel ?? '30 min · Steady',
    dailyReminder: profile?.dailyReminder ?? true,
    voiceRoomAlerts: profile?.voiceRoomAlerts ?? true,
    onboardingCompleted: Boolean(profile?.onboardingCompletedAt),
    role: user.role,
  };
}
===== END FILE: src/auth/userDto.ts =====

===== BEGIN FILE: src/auth/validation.ts =====
import { z } from 'zod';

export const jlptLevelSchema = z.enum(['N5', 'N4', 'N3', 'N2', 'N1']);

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
  targetLevel: jlptLevelSchema.default('N5'),
  dailyMinutesGoal: z.number().int().min(5).max(240).default(30),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  currentLevel: jlptLevelSchema.optional(),
  targetLevel: jlptLevelSchema.optional(),
  dailyMinutesGoal: z.number().int().min(5).max(240).optional(),
  dailyReminder: z.boolean().optional(),
  voiceRoomAlerts: z.boolean().optional(),
}).refine((value) => Object.keys(value).length > 0, 'Provide at least one profile field.');

export const onboardingSchema = z.object({
  targetLevel: jlptLevelSchema,
  dailyMinutesGoal: z.number().int().min(5).max(240),
});

export const placementSubmissionSchema = z.object({
  answers: z.array(z.object({
    questionId: z.string().min(1),
    choiceId: z.string().min(1),
  })).length(5),
});
===== END FILE: src/auth/validation.ts =====

===== BEGIN FILE: src/data/nihongoData.ts =====
import type {
  CurriculumUnit,
  JLPTLevel,
  KanjiEntry,
  ModerationItem,
  UserProfile,
  VocabEntry,
} from '../types';

export const DESIGN_IMAGES = {
  toriiSakura: '/images/torii-sakura.jpg',
  kyotoGarden: '/images/kyoto-garden.jpg',
  avatarAoi: '/images/avatar-aoi.png',
  avatarKenji: '/images/avatar-kenji.jpg',
};

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Aoi Sato (佐藤 葵)',
  email: 'aoi.sato@example.com',
  level: 'N4',
  dailyMinutesGoal: 30,
  paceLabel: '30 min · Steady',
  streakDays: 14,
  xp: 1420,
  kanjiMastered: 317,
  dailyReminder: true,
  voiceRoomAlerts: true,
  offlinePacks: ['n4-core'],
};

export interface JLPTPathInfo {
  level: JLPTLevel;
  tabLabel: string;
  badge: string;
  badgeBg: string;
  badgeText: string;
  title: string;
  kanji: string;
  vocab: string;
  grammar: string;
  duration: string;
  objectives: string;
  reading: string;
  prereq: string;
  topics: string[];
  exam: string;
  next: string;
}

export const KANJI_DATA: KanjiEntry[] = [
  { ch: '日', on: 'ニチ・ジツ', kun: 'ひ・か', mean: 'Day, Sun', strokes: 4, level: 'JLPT N5', jlpt: 'N5', rad: '日 (sun) · 日本 (Japan), 毎日 (every day)' },
  { ch: '月', on: 'ゲツ・ガツ', kun: 'つき', mean: 'Month, Moon', strokes: 4, level: 'JLPT N5', jlpt: 'N5', rad: '月 (moon) · 一月 (January), 今月 (this month)' },
  { ch: '火', on: 'カ', kun: 'ひ', mean: 'Fire', strokes: 4, level: 'JLPT N5', jlpt: 'N5', rad: '火 (fire) · 火曜日 (Tuesday), 花火 (fireworks)' },
  { ch: '水', on: 'スイ', kun: 'みず', mean: 'Water', strokes: 4, level: 'JLPT N5', jlpt: 'N5', rad: '水 (water) · 水曜日 (Wednesday), お水 (water)' },
  { ch: '木', on: 'モク・ボク', kun: 'き', mean: 'Tree, Wood', strokes: 4, level: 'JLPT N5', jlpt: 'N5', rad: '木 (tree) · 木曜日 (Thursday), 大木 (big tree)' },
  { ch: '金', on: 'キン・コン', kun: 'かね', mean: 'Gold, Money', strokes: 8, level: 'JLPT N5', jlpt: 'N5', rad: '金 (gold) · 金曜日 (Friday), お金 (money)' },
  { ch: '土', on: 'ド・ト', kun: 'つち', mean: 'Earth, Soil', strokes: 3, level: 'JLPT N5', jlpt: 'N5', rad: '土 (earth) · 土曜日 (Saturday), 土地 (land)' },
  { ch: '山', on: 'サン', kun: 'やま', mean: 'Mountain', strokes: 3, level: 'JLPT N5', jlpt: 'N5', rad: '山 (mountain) · 富士山 (Mt. Fuji), 登山 (climbing)' },
  { ch: '川', on: 'セン', kun: 'かわ', mean: 'River', strokes: 3, level: 'JLPT N5', jlpt: 'N5', rad: '川 (river) · 小川 (stream), 川口 (river mouth)' },
  { ch: '人', on: 'ジン・ニン', kun: 'ひと', mean: 'Person', strokes: 2, level: 'JLPT N5', jlpt: 'N5', rad: '人 (person) · 日本人 (Japanese person), 一人 (one person)' },
  { ch: '口', on: 'コウ・ク', kun: 'くち', mean: 'Mouth, Gate', strokes: 3, level: 'JLPT N5', jlpt: 'N5', rad: '口 (mouth) · 入口 (entrance), 出口 (exit)' },
  { ch: '本', on: 'ホン', kun: 'もと', mean: 'Book, Origin', strokes: 5, level: 'JLPT N5', jlpt: 'N5', rad: '木 (tree) · 日本 (Japan), 本屋 (bookstore)' },
  { ch: '旅', on: 'リョ', kun: 'たび', mean: 'Journey, Travel', strokes: 10, level: 'JLPT N4', jlpt: 'N4', rad: '方 (direction) · 旅行 (travel), 旅館 (ryokan)' },
  { ch: '駅', on: 'エキ', kun: '—', mean: 'Train Station', strokes: 14, level: 'JLPT N4', jlpt: 'N4', rad: '馬 (horse) · 駅前 (station front), 東京駅 (Tokyo Station)' },
  { ch: '音', on: 'オン・イン', kun: 'おと・ね', mean: 'Sound, Music', strokes: 9, level: 'JLPT N4', jlpt: 'N4', rad: '音 (sound) · 音楽 (music), 発音 (pronunciation)' },
  { ch: '空', on: 'クウ', kun: 'そら・あ(く)', mean: 'Sky, Empty', strokes: 8, level: 'JLPT N4', jlpt: 'N4', rad: '穴 (hole) · 空港 (airport), 青空 (blue sky)' },
  { ch: '海', on: 'カイ', kun: 'うみ', mean: 'Sea, Ocean', strokes: 9, level: 'JLPT N4', jlpt: 'N4', rad: '水 (water) · 海外 (overseas), 日本海 (Sea of Japan)' },
  { ch: '花', on: 'カ', kun: 'はな', mean: 'Flower', strokes: 7, level: 'JLPT N4', jlpt: 'N4', rad: '艹 (grass) · 花見 (flower viewing), 花火 (fireworks)' },
  { ch: '雨', on: 'ウ', kun: 'あめ', mean: 'Rain', strokes: 8, level: 'JLPT N5', jlpt: 'N5', rad: '雨 (rain) · 大雨 (heavy rain), 雨天 (rainy weather)' },
  { ch: '電', on: 'デン', kun: '—', mean: 'Electricity', strokes: 13, level: 'JLPT N5', jlpt: 'N5', rad: '雨 (rain) · 電車 (train), 電話 (telephone)' },
  { ch: '車', on: 'シャ', kun: 'くるま', mean: 'Car, Vehicle', strokes: 7, level: 'JLPT N5', jlpt: 'N5', rad: '車 (vehicle) · 電車 (train), 自転車 (bicycle)' },
  { ch: '読', on: 'ドク・トク', kun: 'よ(む)', mean: 'Read', strokes: 14, level: 'JLPT N5', jlpt: 'N5', rad: '言 (speech) · 読書 (reading), 読み方 (reading way)' },
  { ch: '書', on: 'ショ', kun: 'か(く)', mean: 'Write', strokes: 10, level: 'JLPT N5', jlpt: 'N5', rad: '曰 (say) · 辞書 (dictionary), 図書館 (library)' },
  { ch: '桜', on: 'オウ', kun: 'さくら', mean: 'Cherry Blossom', strokes: 10, level: 'JLPT N4', jlpt: 'N4', rad: '木 (tree) · 桜餅 (sakuramochi), 夜桜 (night sakura)' },
];

export const FEATURED_KANJI_CHARS = ['旅', '駅', '桜', '音'];

export type KanaEntry = [string, string, string, string] | null;

export const GOJUON_DATA: KanaEntry[] = [
  ['あ', 'ア', 'a', 'bg-washi-white'], ['い', 'イ', 'i', 'bg-washi-white'], ['う', 'ウ', 'u', 'bg-washi-white'], ['え', 'エ', 'e', 'bg-washi-white'], ['お', 'オ', 'o', 'bg-washi-white'],
  ['か', 'カ', 'ka', 'bg-sakura-pink/25'], ['き', 'キ', 'ki', 'bg-sakura-pink/25'], ['く', 'ク', 'ku', 'bg-sakura-pink/25'], ['け', 'ケ', 'ke', 'bg-sakura-pink/25'], ['こ', 'コ', 'ko', 'bg-sakura-pink/25'],
  ['さ', 'サ', 'sa', 'bg-sky-blue/25'], ['し', 'シ', 'shi', 'bg-sky-blue/25'], ['す', 'ス', 'su', 'bg-sky-blue/25'], ['せ', 'セ', 'se', 'bg-sky-blue/25'], ['そ', 'ソ', 'so', 'bg-sky-blue/25'],
  ['た', 'タ', 'ta', 'bg-golden-sand/25'], ['ち', 'チ', 'chi', 'bg-golden-sand/25'], ['つ', 'ツ', 'tsu', 'bg-golden-sand/25'], ['て', 'テ', 'te', 'bg-golden-sand/25'], ['と', 'ト', 'to', 'bg-golden-sand/25'],
  ['な', 'ナ', 'na', 'bg-matcha-green/25'], ['に', 'ニ', 'ni', 'bg-matcha-green/25'], ['ぬ', 'ヌ', 'nu', 'bg-matcha-green/25'], ['ね', 'ネ', 'ne', 'bg-matcha-green/25'], ['の', 'ノ', 'no', 'bg-matcha-green/25'],
  ['は', 'ハ', 'ha', 'bg-washi-white'], ['ひ', 'ヒ', 'hi', 'bg-washi-white'], ['ふ', 'フ', 'fu', 'bg-washi-white'], ['へ', 'ヘ', 'he', 'bg-washi-white'], ['ほ', 'ホ', 'ho', 'bg-washi-white'],
  ['ま', 'マ', 'ma', 'bg-sakura-pink/25'], ['み', 'ミ', 'mi', 'bg-sakura-pink/25'], ['む', 'ム', 'mu', 'bg-sakura-pink/25'], ['め', 'メ', 'me', 'bg-sakura-pink/25'], ['も', 'モ', 'mo', 'bg-sakura-pink/25'],
  ['や', 'ヤ', 'ya', 'bg-sky-blue/25'], null, ['ゆ', 'ユ', 'yu', 'bg-sky-blue/25'], null, ['よ', 'ヨ', 'yo', 'bg-sky-blue/25'],
  ['ら', 'ラ', 'ra', 'bg-golden-sand/25'], ['り', 'リ', 'ri', 'bg-golden-sand/25'], ['る', 'ル', 'ru', 'bg-golden-sand/25'], ['れ', 'レ', 're', 'bg-golden-sand/25'], ['ろ', 'ロ', 'ro', 'bg-golden-sand/25'],
  ['わ', 'ワ', 'wa', 'bg-matcha-green/25'], null, null, null, ['を', 'ヲ', 'wo', 'bg-matcha-green/25'],
  ['ん', 'ン', 'n', 'bg-golden-sand/40'], null, null, null, null,
];

export const DAKUTEN_DATA: KanaEntry[] = [
  ['が', 'ガ', 'ga', 'bg-washi-white'], ['ぎ', 'ギ', 'gi', 'bg-washi-white'], ['ぐ', 'グ', 'gu', 'bg-washi-white'], ['げ', 'ゲ', 'ge', 'bg-washi-white'], ['ご', 'ゴ', 'go', 'bg-washi-white'],
  ['ざ', 'ザ', 'za', 'bg-sakura-pink/25'], ['じ', 'ジ', 'ji', 'bg-sakura-pink/25'], ['ず', 'ズ', 'zu', 'bg-sakura-pink/25'], ['ぜ', 'ゼ', 'ze', 'bg-sakura-pink/25'], ['ぞ', 'ゾ', 'zo', 'bg-sakura-pink/25'],
  ['だ', 'ダ', 'da', 'bg-sky-blue/25'], ['ぢ', 'ヂ', 'ji (di)', 'bg-sky-blue/25'], ['づ', 'ヅ', 'zu (du)', 'bg-sky-blue/25'], ['で', 'デ', 'de', 'bg-sky-blue/25'], ['ど', 'ド', 'do', 'bg-sky-blue/25'],
  ['ば', 'バ', 'ba', 'bg-golden-sand/25'], ['び', 'ビ', 'bi', 'bg-golden-sand/25'], ['ぶ', 'ブ', 'bu', 'bg-golden-sand/25'], ['べ', 'ベ', 'be', 'bg-golden-sand/25'], ['ぼ', 'ボ', 'bo', 'bg-golden-sand/25'],
  ['ぱ', 'パ', 'pa', 'bg-matcha-green/25'], ['ぴ', 'ピ', 'pi', 'bg-matcha-green/25'], ['ぷ', 'プ', 'pu', 'bg-matcha-green/25'], ['ぺ', 'ペ', 'pe', 'bg-matcha-green/25'], ['ぽ', 'ポ', 'po', 'bg-matcha-green/25'],
];

export const YOON_DATA: KanaEntry[] = [
  ['きゃ', 'キャ', 'kya', 'bg-washi-white'], ['きゅ', 'キュ', 'kyu', 'bg-washi-white'], ['きょ', 'キョ', 'kyo', 'bg-washi-white'],
  ['しゃ', 'シャ', 'sha', 'bg-sakura-pink/25'], ['しゅ', 'シュ', 'shu', 'bg-sakura-pink/25'], ['しょ', 'ショ', 'sho', 'bg-sakura-pink/25'],
  ['ちゃ', 'チャ', 'cha', 'bg-sky-blue/25'], ['ちゅ', 'チュ', 'chu', 'bg-sky-blue/25'], ['ちょ', 'チョ', 'cho', 'bg-sky-blue/25'],
  ['にゃ', 'ニャ', 'nya', 'bg-golden-sand/25'], ['にゅ', 'ニュ', 'nyu', 'bg-golden-sand/25'], ['にょ', 'ニョ', 'nyo', 'bg-golden-sand/25'],
  ['ひゃ', 'ヒャ', 'hya', 'bg-matcha-green/25'], ['ひゅ', 'ヒュ', 'hyu', 'bg-matcha-green/25'], ['ひょ', 'ヒョ', 'hyo', 'bg-matcha-green/25'],
  ['みゃ', 'ミャ', 'mya', 'bg-washi-white'], ['みゅ', 'ミュ', 'myu', 'bg-washi-white'], ['みょ', 'ミョ', 'myo', 'bg-washi-white'],
  ['りゃ', 'リャ', 'rya', 'bg-sakura-pink/25'], ['りゅ', 'リュ', 'ryu', 'bg-sakura-pink/25'], ['りょ', 'リョ', 'ryo', 'bg-sakura-pink/25'],
  ['ぎゃ', 'ギャ', 'gya', 'bg-sky-blue/25'], ['ぎゅ', 'ギュ', 'gyu', 'bg-sky-blue/25'], ['ぎょ', 'ギョ', 'gyo', 'bg-sky-blue/25'],
  ['じゃ', 'ジャ', 'ja', 'bg-golden-sand/25'], ['じゅ', 'ジュ', 'ju', 'bg-golden-sand/25'], ['じょ', 'ジョ', 'jo', 'bg-golden-sand/25'],
  ['びゃ', 'ビャ', 'bya', 'bg-matcha-green/25'], ['びゅ', 'ビュ', 'byu', 'bg-matcha-green/25'], ['びょ', 'ビョ', 'byo', 'bg-matcha-green/25'],
  ['ぴゃ', 'ピャ', 'pya', 'bg-washi-white'], ['ぴゅ', 'ピュ', 'pyu', 'bg-washi-white'], ['ぴょ', 'ピョ', 'pyo', 'bg-washi-white'],
];

export const VOCAB_DATA: VocabEntry[] = [
  {
    id: 'omiyage',
    word: 'お土産',
    reading: 'おみやげ',
    pitchLabel: 'Pitch [0] Heiban',
    pitchSteps: [0, 1, 1, 1, 1],
    meaning: 'Souvenir, gift brought back from a trip.',
    exampleJp: '京都でお土産を買いました。',
    exampleEn: 'I bought souvenirs in Kyoto.',
    level: 'N4',
    register: 'Polite',
  },
  {
    id: 'yoyaku',
    word: '予約',
    reading: 'よやく',
    pitchLabel: 'Pitch [0] Noun / する',
    pitchSteps: [0, 1, 1],
    meaning: 'Reservation, booking (hotels, restaurants, trains).',
    exampleJp: '明日の夜、二人で予約したいです。',
    exampleEn: 'I would like to make a reservation for two tomorrow evening.',
    level: 'N4',
    register: 'Standard',
  },
  {
    id: 'shuppatsu',
    word: '出発',
    reading: 'しゅっぱつ',
    pitchLabel: 'Pitch [0] Noun / する',
    pitchSteps: [0, 1, 1, 1],
    meaning: 'Departure, setting off on a journey.',
    exampleJp: '新幹線は九時に出発します。',
    exampleEn: 'The Shinkansen departs at nine o’clock.',
    level: 'N4',
    register: 'Standard',
  },
  {
    id: 'annai',
    word: '案内',
    reading: 'あんない',
    pitchLabel: 'Pitch [3] Nakadaka',
    pitchSteps: [0, 1, 1, 0],
    meaning: 'Guidance, showing someone around, information.',
    exampleJp: '京都駅を案内していただけませんか。',
    exampleEn: 'Could you kindly show me around Kyoto Station?',
    level: 'N4',
    register: 'Keigo-friendly',
  },
];

export const QUIZ_QUESTIONS = [
  {
    prompt: 'Choose the correct particle: 図書館（　）本を借ります。',
    options: ['A. に', 'B. で', 'C. を', 'D. へ'],
    correctIndex: 1,
    feedback: 'Correct! で marks the location where an action (borrowing a book) takes place.',
  },
  {
    prompt: 'Choose the polite favor form: 駅まで送って（　）。',
    options: ['A. ください', 'B. いただけませんか', 'C. みろ', 'D. しまう'],
    correctIndex: 1,
    feedback: '〜ていただけませんか is the softest polite request ("Could you kindly take me...").',
  },
  {
    prompt: 'Which particle marks a destination of movement: 来月、京都（　）行きます。',
    options: ['A. で', 'B. から', 'C. に', 'D. は'],
    correctIndex: 2,
    feedback: 'に (or へ) marks the destination of movement verbs like 行く, 来る, and 帰る.',
  },
  {
    prompt: 'Pick the reading for 出発 (Departure):',
    options: ['A. しゅつはつ', 'B. しゅっぱつ', 'C. であい', 'D. しっぱつ'],
    correctIndex: 1,
    feedback: '出発 is read しゅっぱつ with a small っ (sokuon) and p-sound (handakuten).',
  },
  {
    prompt: 'Choose the particle for existing location: 駅の前（　）カフェがあります。',
    options: ['A. で', 'B. を', 'C. に', 'D. の'],
    correctIndex: 2,
    feedback: 'With existence verbs (ある・いる), use に for the location where something exists.',
  },
];

export const SRS_DECK = [
  { word: '出発', reading: 'しゅっぱつ', meaning: 'Departure', level: 'JLPT N4' },
  { word: '予約', reading: 'よやく', meaning: 'Reservation / Booking', level: 'JLPT N4' },
  { word: '旅館', reading: 'りょかん', meaning: 'Traditional Japanese Inn', level: 'JLPT N4' },
  { word: '切符', reading: 'きっぷ', meaning: 'Ticket (train / bus)', level: 'JLPT N5' },
  { word: 'お土産', reading: 'おみやげ', meaning: 'Travel Souvenir', level: 'JLPT N4' },
  { word: '案内', reading: 'あんない', meaning: 'Guidance / Information', level: 'JLPT N4' },
];

export const KANA_DRILL_BANK = [
  { h: 'あ', k: 'ア', r: 'a', d: ['a', 'i', 'o', 'u'] },
  { h: 'き', k: 'キ', r: 'ki', d: ['ki', 'sa', 'chi', 'ri'] },
  { h: 'し', k: 'シ', r: 'shi', d: ['shi', 'tsu', 'so', 'n'] },
  { h: 'つ', k: 'ツ', r: 'tsu', d: ['tsu', 'shi', 'su', 'te'] },
  { h: 'ね', k: 'ネ', r: 'ne', d: ['ne', 'wa', 're', 'nu'] },
  { h: 'は', k: 'ハ', r: 'ha', d: ['ha', 'ho', 'ma', 'pa'] },
  { h: 'む', k: 'ム', r: 'mu', d: ['mu', 'su', 'mo', 'me'] },
  { h: 'よ', k: 'ヨ', r: 'yo', d: ['yo', 'yu', 'ya', 'ko'] },
  { h: 'ら', k: 'ラ', r: 'ra', d: ['ra', 'fu', 'ta', 'wa'] },
  { h: 'を', k: 'ヲ', r: 'wo', d: ['wo', 'a', 'n', 'o'] },
];

export const INITIAL_CURRICULUM_UNITS: CurriculumUnit[] = [
  {
    id: 'n4-u4',
    title: 'JLPT N4 · Unit 4: Polite Requests (〜ていただけますか)',
    level: 'N4',
    kanjiCount: 12,
    vocabCount: 35,
    mediaNote: '1 Audio Dialogue',
    status: 'Published',
  },
  {
    id: 'n3-u9',
    title: 'JLPT N3 · Unit 9: Business Keigo Foundations',
    level: 'N3',
    kanjiCount: 18,
    vocabCount: 42,
    mediaNote: 'Draft Audio',
    status: 'In Review',
  },
  {
    id: 'n5-u1',
    title: 'JLPT N5 · Unit 1: First Greetings & Self-Introductions',
    level: 'N5',
    kanjiCount: 10,
    vocabCount: 28,
    mediaNote: '2 Audio Dialogues',
    status: 'Published',
  },
];

export const INITIAL_MODERATION_QUEUE: ModerationItem[] = [
  {
    id: 'mod-1',
    title: 'Voice Room Host Application · Haruki M.',
    description: 'Native Kyoto speaker applying to host N3/N4 evening conversation rooms.',
    applicant: 'Haruki M.',
    status: 'pending',
  },
  {
    id: 'mod-2',
    title: 'Community Study Guide Review · Kana Mnemonics',
    description: 'Illustrated katakana シ vs ツ visual guide submitted for the N5 Starter Pack.',
    applicant: 'Mina K.',
    status: 'pending',
  },
];

export function speakJapaneseText(text: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'ja-JP';
        utter.rate = 0.85;
        utter.onend = () => resolve();
        utter.onerror = () => resolve();
        window.speechSynthesis.speak(utter);
        setTimeout(() => resolve(), 2200);
        return;
      } catch {
        // Fallback silently below
      }
    }
    setTimeout(() => resolve(), 900);
  });
}
===== END FILE: src/data/nihongoData.ts =====

===== BEGIN FILE: src/lib/authApi.ts =====
import type { JLPTLevel, UserProfile } from '../types';
import type { JLPTPathInfo } from '../data/nihongoData';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  level: JLPTLevel;
  targetLevel: JLPTLevel;
  dailyMinutesGoal: number;
  paceLabel: string;
  dailyReminder: boolean;
  voiceRoomAlerts: boolean;
  onboardingCompleted: boolean;
  role: 'USER' | 'ADMIN';
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init.headers },
  });
  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(body?.error ?? 'Something went wrong. Please try again.');
  }
  return body as T;
}

export const authApi = {
  register: (payload: {
    name: string;
    email: string;
    password: string;
    targetLevel: JLPTLevel;
    dailyMinutesGoal: number;
  }) => api<{ user: AuthUser }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  login: (email: string, password: string) =>
    api<{ user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => api<{ user: AuthUser }>('/api/auth/me'),
  logout: () => api<void>('/api/auth/logout', { method: 'POST' }),
  completeOnboarding: (targetLevel: JLPTLevel, dailyMinutesGoal: number) =>
    api<{ user: AuthUser }>('/api/onboarding/complete', {
      method: 'POST',
      body: JSON.stringify({ targetLevel, dailyMinutesGoal }),
    }),
  updateProfile: (payload: Partial<Pick<AuthUser, 'level' | 'targetLevel' | 'dailyReminder' | 'voiceRoomAlerts'>> & { currentLevel?: JLPTLevel }) =>
    api<{ user: AuthUser }>('/api/onboarding/profile', { method: 'PATCH', body: JSON.stringify(payload) }),
  paths: () =>
    api<{ paths: Array<{ level: JLPTLevel; content: JLPTPathInfo; startedAt: string | null }> }>('/api/paths'),
  startPath: (level: JLPTLevel) =>
    api<{ user: AuthUser }>(`/api/paths/${level}/start`, { method: 'POST' }),
  placementQuestions: () => api<{
    questions: Array<{
      id: string;
      prompt: string;
      choices: Array<{ id: string; text: string }>;
    }>;
  }>('/api/onboarding/placement'),
  submitPlacement: (answers: Array<{ questionId: string; choiceId: string }>) =>
    api<{
      score: number;
      totalQuestions: number;
      recommendedLevel: JLPTLevel;
      user?: AuthUser;
    }>('/api/onboarding/placement', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    }),
};

export function toUserProfile(user: AuthUser): Partial<UserProfile> {
  return {
    name: user.name,
    email: user.email,
    level: user.level,
    dailyMinutesGoal: user.dailyMinutesGoal,
    paceLabel: user.paceLabel,
    dailyReminder: user.dailyReminder,
    voiceRoomAlerts: user.voiceRoomAlerts,
  };
}
===== END FILE: src/lib/authApi.ts =====

===== BEGIN FILE: src/lib/prisma.ts =====
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString =
  process.env.NODE_ENV === 'test' ? process.env.TEST_DATABASE_URL : process.env.DATABASE_URL;

export const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
===== END FILE: src/lib/prisma.ts =====

===== BEGIN FILE: src/pages/AuthOnboarding.tsx =====
import { type FormEvent, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { JLPTLevel, RouteId, UserProfile } from '../types';
import { DESIGN_IMAGES } from '../data/nihongoData';
import { SafeImage } from '../components/SafeImage';
import { authApi, type AuthUser } from '../lib/authApi';

interface AuthOnboardingProps {
  initialTab?: 'register' | 'signin' | 'placement';
  user: UserProfile;
  onSaveProfile: (updates: Partial<UserProfile>) => void;
  onNavigate: (route: RouteId) => void;
  onAuthenticated: (user: AuthUser) => void;
  signedIn: boolean;
}

type Questions = Awaited<ReturnType<typeof authApi.placementQuestions>>['questions'];

const LEVELS: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];
const PACES = [
  { label: '15 min · Light', minutes: 15 },
  { label: '30 min · Steady', minutes: 30 },
  { label: '60 min · Intensive', minutes: 60 },
];

export function AuthOnboarding({
  initialTab = 'register',
  user,
  onSaveProfile,
  onNavigate,
  onAuthenticated,
  signedIn,
}: AuthOnboardingProps) {
  const [tab, setTab] = useState<'register' | 'signin' | 'placement'>(initialTab);
  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<JLPTLevel>(user.level);
  const [selectedPace, setSelectedPace] = useState(
    PACES.find((p) => p.minutes === user.dailyMinutesGoal) ?? PACES[1],
  );
  const [questions, setQuestions] = useState<Questions>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ score: number; total: number; level: JLPTLevel } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => setError(''), [tab]);
  useEffect(() => {
    if (tab !== 'placement' || questions.length) return;
    authApi.placementQuestions().then((r) => setQuestions(r.questions)).catch((e) => setError(e.message));
  }, [tab, questions.length]);

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };
  const toAnswers = () => Object.entries(answers).map(([questionId, choiceId]) => ({ questionId, choiceId }));

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      const minutes = selectedPace.minutes;
      let { user: account } = await authApi.register({ name, email, password, targetLevel: selectedLevel, dailyMinutesGoal: minutes });
      // The account exists now, so a failure below must not send the user back to registration.
      try {
        account = (await authApi.completeOnboarding(selectedLevel, minutes)).user;
        // A placement taken before signing up is saved to the new account.
        if (result) account = (await authApi.submitPlacement(toAnswers())).user ?? account;
      } catch (e) {
        console.warn('Onboarding was not fully saved', e);
      }
      onAuthenticated(account);
      onNavigate('dashboard');
    });
  };

  const handleSignIn = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      onAuthenticated((await authApi.login(email, password)).user);
      onNavigate('dashboard');
    });
  };

  const handlePlacementSubmit = () =>
    run(async () => {
      const r = await authApi.submitPlacement(toAnswers());
      setResult({ score: r.score, total: r.totalQuestions, level: r.recommendedLevel });
      if (r.user) onAuthenticated(r.user);
    });

  return (
    <div className="bg-washi-white text-ink-black font-body min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Left Atmospheric Editorial Panel */}
      <aside className="lg:col-span-5 bg-deep-indigo text-pure-white p-8 lg:p-12 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-ink-black">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 text-left"
          >
            <span
              className="w-7 h-7 bg-japanese-vermilion text-pure-white rounded-xs flex items-center justify-center font-headline text-sm font-bold leading-none"
              aria-hidden="true"
            >
              日
            </span>
            <span className="font-headline text-title-md text-pure-white tracking-[0.06em]">
              NIHONGO JOURNEY
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-label text-label-sm text-golden-sand hover:underline whitespace-nowrap"
          >
            Back to Home
          </button>
        </div>

        <div className="flex flex-col gap-6">
          <span className="inline-block self-start px-2.5 py-1 bg-sakura-pink text-ink-black rounded-sm font-label text-label-sm tracking-wide">
            ようこそ · Welcome
          </span>
          <h1 className="font-headline text-display-md-mobile md:text-display-md text-pure-white text-balance">
            Shape your daily Japanese study ritual.
          </h1>
          <p className="font-body text-body-md text-washi-white">
            Pick your JLPT goal, take an optional 5-minute placement check, and enter a workspace
            built for calm, colorful focus.
          </p>
          <figure className="border border-golden-sand rounded-md overflow-hidden">
            <SafeImage
              src={DESIGN_IMAGES.kyotoGarden}
              alt="Traditional Kyoto wooden study room overlooking a moss garden"
              fallbackKanji="庭"
              fallbackLabel="Kyoto Moss Garden Study"
              className="w-full h-[220px] object-cover"
            />
          </figure>
        </div>

        <p className="font-body text-body-sm text-washi-white">
          Your account and placement results are saved securely to your profile.
        </p>
      </aside>

      {/* Right Interactive Auth & Onboarding Flow */}
      <main className="lg:col-span-7 p-6 sm:p-8 lg:p-16 flex items-center justify-center">
        <div className="w-full max-w-xl bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-8">
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="flex flex-wrap gap-2 border-b border-light-outline-variant pb-4"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              onClick={() => setTab('register')}
              className={`px-4 py-2 rounded-sm font-label text-label-md whitespace-nowrap transition-colors ${
                tab === 'register'
                  ? 'bg-deep-indigo text-pure-white'
                  : 'bg-washi-white text-ink-black border border-ink-black hover:bg-hairline/40'
              }`}
            >
              Create Account &amp; Setup
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'signin'}
              onClick={() => setTab('signin')}
              className={`px-4 py-2 rounded-sm font-label text-label-md whitespace-nowrap transition-colors ${
                tab === 'signin'
                  ? 'bg-deep-indigo text-pure-white'
                  : 'bg-washi-white text-ink-black border border-ink-black hover:bg-hairline/40'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'placement'}
              onClick={() => setTab('placement')}
              className={`px-4 py-2 rounded-sm font-label text-label-md whitespace-nowrap transition-colors ${
                tab === 'placement'
                  ? 'bg-golden-sand text-ink-black border border-ink-black'
                  : 'bg-golden-sand/70 text-ink-black hover:bg-golden-sand'
              }`}
            >
              Placement Check
            </button>
          </div>

          {error && (
            <p role="alert" className="p-3 bg-sakura-pink rounded-sm font-body text-body-sm">{error}</p>
          )}

          {tab === 'register' && (
            <form onSubmit={handleRegister} className="flex flex-col gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-ink-black">Learner Name</span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2 min-h-[40px] bg-pure-white border border-ink-black rounded-sm font-body text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-ink-black">Email Address</span>
                  <input
                    type="email"
                  required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 min-h-[40px] bg-pure-white border border-ink-black rounded-sm font-body text-body-md"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">Password (12+ characters)</span>
                <input
                  type="password"
                  required
                  minLength={12}
                  maxLength={128}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 min-h-[40px] bg-pure-white border border-ink-black rounded-sm font-body text-body-md"
                />
              </label>

              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md text-ink-black">
                  Select Target JLPT Level
                </span>
                <div className="grid grid-cols-5 gap-2">
                  {LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSelectedLevel(lvl)}
                      className={`px-2 py-2 rounded-sm border border-ink-black font-label text-label-md transition-colors ${
                        selectedLevel === lvl
                          ? 'bg-sky-blue text-ink-black'
                          : 'bg-washi-white text-ink-black hover:bg-hairline/40'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md text-ink-black">Daily Study Pace</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {PACES.map((pace) => (
                    <button
                      key={pace.minutes}
                      type="button"
                      onClick={() => setSelectedPace(pace)}
                      className={`p-2.5 rounded-sm border border-ink-black font-label text-label-md transition-colors ${
                        selectedPace.minutes === pace.minutes
                          ? 'bg-matcha-green text-ink-black'
                          : 'bg-washi-white text-ink-black hover:bg-hairline/40'
                      }`}
                    >
                      {pace.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] bg-light-primary text-light-on-primary rounded-sm font-label text-label-lg hover:opacity-90"
                >
                  <span>Enter Learning Workspace</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('paths')}
                  className="font-label text-label-md text-deep-indigo hover:underline"
                >
                  Compare N5–N1 first
                </button>
              </div>
            </form>
          )}

          {tab === 'signin' && (
            <form onSubmit={handleSignIn} className="flex flex-col gap-6">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">Email Address</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 min-h-[40px] bg-pure-white border border-ink-black rounded-sm font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">Password</span>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 min-h-[40px] bg-pure-white border border-ink-black rounded-sm font-body text-body-md"
                />
              </label>
              <button
                type="submit"
                  disabled={busy}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] bg-light-primary text-light-on-primary rounded-sm font-label text-label-lg hover:opacity-90"
              >
                Sign In to Workspace
              </button>
            </form>
          )}

          {tab === 'placement' && (
            <div className="flex flex-col gap-4">
              <h2 className="font-headline text-headline-md">Quick Placement · 実力チェック</h2>
              {questions.map((q, i) => (
                <fieldset key={q.id} className="flex flex-col gap-2">
                  <legend className="font-body text-body-md mb-2">{i + 1}. {q.prompt}</legend>
                  <div className="flex flex-wrap gap-2">
                    {q.choices.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={answers[q.id] === c.id}
                        onClick={() => {
                          setAnswers((prev) => ({ ...prev, [q.id]: c.id }));
                          setResult(null);
                        }}
                        className={`px-4 py-2 border border-ink-black rounded-sm ${answers[q.id] === c.id ? 'bg-sky-blue' : 'bg-washi-white'}`}
                      >
                        {c.text}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ))}
              {result && (
                <p role="status" className="font-body text-body-md text-deep-indigo">
                  Score {result.score}/{result.total}. Recommended track: <strong>JLPT {result.level}</strong>
                </p>
              )}
              <button
                type="button"
                disabled={busy || (!result && (!questions.length || Object.keys(answers).length < questions.length))}
                onClick={() => {
                  if (!result) return handlePlacementSubmit();
                  setSelectedLevel(result.level);
                  if (signedIn) onNavigate('dashboard');
                  else setTab('register');
                }}
                className="px-6 py-2.5 min-h-[44px] bg-deep-indigo text-pure-white rounded-sm font-label text-label-lg disabled:opacity-50"
              >
                {!result ? 'Check My Level' : signedIn ? 'Start Recommended Track' : 'Create Account to Save'}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
===== END FILE: src/pages/AuthOnboarding.tsx =====

===== BEGIN FILE: src/pages/LearningPaths.tsx =====
import { useCallback, useEffect, useState } from 'react';
import { authApi } from '../lib/authApi';
import type { JLPTLevel, RouteId } from '../types';
import { DESIGN_IMAGES, type JLPTPathInfo } from '../data/nihongoData';
import { SafeImage } from '../components/SafeImage';

interface LearningPathsProps {
  initialLevel?: JLPTLevel;
  insideApp?: boolean;
  onStartPath: (level: JLPTLevel) => void | Promise<void>;
  onNavigate: (route: RouteId) => void;
}

const LEVELS: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

export function LearningPaths({
  initialLevel = 'N5',
  insideApp = false,
  onStartPath,
  onNavigate,
}: LearningPathsProps) {
  const [activeLevel, setActiveLevel] = useState<JLPTLevel>(initialLevel);
  const [paths, setPaths] = useState<Awaited<ReturnType<typeof authApi.paths>>['paths'] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError('');
    authApi.paths().then((r) => setPaths(r.paths)).catch(() => setError('Could not load learning paths.'));
  }, []);
  useEffect(load, [load]);

  const active = paths?.find((p) => p.level === activeLevel);
  const current: JLPTPathInfo | undefined = active?.content;

  const start = async () => {
    setBusy(true);
    setError('');
    try {
      await onStartPath(activeLevel);
    } catch {
      setError('Could not start this path. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (!paths || !current) {
    return (
      <div className="flex-1 p-8 font-body">
        {error ? (
          <div role="alert">
            <p>{error}</p>
            <button type="button" onClick={load} className="mt-2 underline">Retry</button>
          </div>
        ) : (
          <p role="status">{paths ? 'No learning paths are available yet.' : 'Loading learning paths…'}</p>
        )}
      </div>
    );
  }

  return (
    <div className="flex-1">
      {/* Hero Banner */}
      <section className="bg-deep-indigo text-pure-white border-b border-ink-black">
        <div
          className={`${
            insideApp ? 'max-w-6xl' : 'max-w-7xl'
          } mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center`}
        >
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="inline-block self-start px-2.5 py-1 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm tracking-wide">
              Curriculum Explorer · 学習コース
            </span>
            <h1 className="font-headline text-display-md-mobile md:text-display-md text-pure-white text-balance">
              Structured JLPT Learning Paths (N5–N1)
            </h1>
            <p className="font-body text-body-lg text-washi-white">
              Inspect every syllabus, kanji count, grammar target, prerequisite, and mock exam
              format before you begin.
            </p>
          </div>
          <div className="lg:col-span-5">
            <SafeImage
              src={DESIGN_IMAGES.toriiSakura}
              alt="Vermilion torii gate framed by sakura blossoms"
              fallbackKanji="鳥居"
              fallbackLabel="JLPT N5–N1 Syllabus"
              className="w-full h-[200px] object-cover rounded-md border-2 border-sakura-pink"
            />
          </div>
        </div>
      </section>

      <section
        className={`${insideApp ? 'max-w-6xl' : 'max-w-7xl'} mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12`}
      >
        {/* Interactive Level Selector Tabs */}
        <div
          role="tablist"
          aria-label="JLPT Levels"
          className="flex flex-wrap items-center gap-3 border-b border-ink-black pb-4 mb-8"
        >
          {LEVELS.map((lvl) => {
            const info = paths.find((p) => p.level === lvl)?.content;
            if (!info) return null;
            const isSelected = activeLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveLevel(lvl)}
                className={`px-4 py-2 rounded-sm border border-ink-black font-label text-label-lg whitespace-nowrap transition-colors duration-150 ${
                  isSelected
                    ? `${info.badgeBg} ${info.badgeText}`
                    : 'bg-pure-white text-ink-black hover:bg-washi-white'
                }`}
              >
                {info.tabLabel}
              </button>
            );
          })}
        </div>

        {error && <p role="alert" className="mb-4 p-3 bg-sakura-pink rounded-sm">{error}</p>}

        {/* Active Level Detail Sheet */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-pure-white border border-ink-black rounded-md p-6 sm:p-8 flex flex-col gap-8">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-light-outline-variant">
              <div>
                <span
                  className={`inline-flex items-center px-2 py-1 rounded-sm font-label text-label-sm mb-2 ${current.badgeBg} ${current.badgeText}`}
                >
                  {current.badge}
                </span>
                <h2 className="font-headline text-headline-lg text-ink-black text-balance">{current.title}</h2>
              </div>
              <button
                type="button"
                onClick={start}
                disabled={busy}
                className="inline-flex items-center justify-center px-6 py-2 min-h-[40px] bg-light-primary text-light-on-primary rounded-sm font-label text-label-lg hover:opacity-90 whitespace-nowrap"
              >
                {active?.startedAt ? 'Continue This Path' : 'Start This Path'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 bg-washi-white border border-ink-black rounded-sm">
                <p className="font-label text-label-sm text-light-on-surface-variant mb-1">Kanji</p>
                <p className="font-headline text-title-lg xl:text-headline-md text-ink-black tabular-nums whitespace-nowrap">
                  {current.kanji}
                </p>
              </div>
              <div className="p-4 bg-washi-white border border-ink-black rounded-sm">
                <p className="font-label text-label-sm text-light-on-surface-variant mb-1">Vocabulary</p>
                <p className="font-headline text-title-lg xl:text-headline-md text-ink-black tabular-nums whitespace-nowrap">
                  {current.vocab}
                </p>
              </div>
              <div className="p-4 bg-washi-white border border-ink-black rounded-sm">
                <p className="font-label text-label-sm text-light-on-surface-variant mb-1">
                  Grammar
                </p>
                <p className="font-headline text-title-lg xl:text-headline-md text-ink-black tabular-nums whitespace-nowrap">
                  {current.grammar}
                </p>
              </div>
              <div className="p-4 bg-washi-white border border-ink-black rounded-sm">
                <p className="font-label text-label-sm text-light-on-surface-variant mb-1">
                  Duration
                </p>
                <p className="font-headline text-title-lg xl:text-headline-md text-ink-black tabular-nums whitespace-nowrap">
                  {current.duration}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="flex flex-col gap-2">
                <h3 className="font-title text-title-md text-ink-black">Learning Objectives</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {current.objectives}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-title text-title-md text-ink-black">Listening &amp; Reading</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {current.reading}
                </p>
              </div>
            </div>

            <div className="p-6 bg-sakura-pink/30 border border-ink-black rounded-md flex flex-col gap-2">
              <h3 className="font-title text-title-md text-ink-black">
                Core Grammar Topics &amp; Prerequisites
              </h3>
              <p className="font-body text-body-sm text-ink-black">{current.prereq}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {current.topics.map((topic) => (
                  <span
                    key={topic}
                    className="px-2 py-1 bg-pure-white border border-ink-black rounded-sm font-body text-body-sm"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-deep-indigo text-pure-white border border-ink-black rounded-md p-6 sm:p-8 flex flex-col gap-4">
              <span className="px-2.5 py-1 self-start bg-golden-sand text-ink-black rounded-sm font-label text-label-sm tracking-wide">
                Mock Exam · 模擬試験
              </span>
              <h3 className="font-headline text-headline-md text-pure-white">
                Readiness Benchmark
              </h3>
              <p className="font-body text-body-md text-washi-white">{current.exam}</p>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="inline-flex items-center justify-center px-4 py-2 bg-golden-sand text-ink-black rounded-sm font-label text-label-md hover:opacity-90"
              >
                Preview Mock Exam Arena
              </button>
            </div>

            <div className="bg-sky-blue text-ink-black border border-ink-black rounded-md p-6 sm:p-8 flex flex-col gap-2">
              <span className="font-label text-label-sm tracking-wide">
                Progression · 次のステップ
              </span>
              <h3 className="font-title text-title-md text-ink-black">Next Milestone</h3>
              <p className="font-body text-body-md text-ink-black">{current.next}</p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
===== END FILE: src/pages/LearningPaths.tsx =====

===== BEGIN FILE: src/pages/ProgressSettings.tsx =====
import { useState } from 'react';
import { Award, Download, X } from 'lucide-react';
import type { UserProfile } from '../types';
import { DESIGN_IMAGES } from '../data/nihongoData';
import { SafeImage } from '../components/SafeImage';

interface ProgressSettingsProps {
  user: UserProfile;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
  onResetWorkspace: () => void;
  onSignOut: () => void;
}

export function ProgressSettings({
  user,
  onUpdateUser,
  onResetWorkspace,
  onSignOut,
}: ProgressSettingsProps) {
  const [showCertModal, setShowCertModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [exportNotice, setExportNotice] = useState(false);

  const hasN4Pack = user.offlinePacks.includes('n4-core');

  const toggleN4Pack = () => {
    const next = hasN4Pack
      ? user.offlinePacks.filter((p) => p !== 'n4-core')
      : [...user.offlinePacks, 'n4-core'];
    onUpdateUser({ offlinePacks: next });
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        profile: user,
      },
      null,
      2,
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nihongo-journey-study-data.json';
    a.click();
    URL.revokeObjectURL(url);
    setExportNotice(true);
    setTimeout(() => setExportNotice(false), 3000);
  };

  return (
    <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8">
      {/* Profile & Platform Certificates */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-deep-indigo text-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-4">
            <SafeImage
              src={DESIGN_IMAGES.avatarAoi}
              alt={user.name}
              fallbackKanji="葵"
              className="w-16 h-16 rounded-full object-cover border-2 border-golden-sand shrink-0"
            />
            <div>
              <h1 className="font-headline text-headline-lg text-pure-white leading-tight text-balance">
                {user.name}
              </h1>
              <p className="font-body text-body-sm text-washi-white mt-1 tabular-nums">
                JLPT {user.level} Track · {user.streakDays}-Day Streak · {user.kanjiMastered} Kanji
                Mastered
              </p>
            </div>
          </div>

          <div className="p-4 bg-ink-black border border-golden-sand/40 rounded-md flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-sm text-golden-sand tracking-wide">
                Platform Completion Certificate
              </span>
              <button
                type="button"
                onClick={() => setShowCertModal(true)}
                className="px-2.5 py-1 bg-matcha-green text-ink-black rounded-sm font-label text-label-sm hover:opacity-90"
              >
                JLPT N5 Earned · View
              </button>
            </div>
            <p className="font-body text-body-sm text-washi-white">
              Note: Nihongo Journey Completion Certificates recognize platform coursework and mock
              exam mastery; official JLPT certification is administered separately by JEES / Japan
              Foundation.
            </p>
          </div>
        </div>

        {/* Offline Downloads */}
        <div className="lg:col-span-5 bg-golden-sand text-ink-black border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div>
            <span className="font-label text-label-sm tracking-wide">
              Offline Study · オフライン学習
            </span>
            <h2 className="font-headline text-headline-md text-ink-black mt-1 mb-2">
              Downloadable Lesson Packs
            </h2>
            <p className="font-body text-body-sm text-ink-black">
              Save N4 Audio Dialogues and Kanji Decks for offline train study.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-pure-white border border-ink-black rounded-sm">
            <span className="font-label text-label-md tabular-nums">JLPT N4 Core Pack (42 MB)</span>
            <button
              type="button"
              onClick={toggleN4Pack}
              className={`px-2.5 py-1 rounded-sm font-label text-label-sm ${
                hasN4Pack
                  ? 'bg-matcha-green text-ink-black'
                  : 'bg-deep-indigo text-pure-white'
              }`}
            >
              {hasN4Pack ? 'Saved Offline' : 'Save Pack'}
            </button>
          </div>
        </div>
      </section>

      {/* Reminders & Data Privacy */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-4">
          <h2 className="font-headline text-headline-md text-ink-black">
            Study Reminders &amp; Notifications
          </h2>
          <label className="flex items-center justify-between p-3 bg-washi-white border border-ink-black rounded-sm cursor-pointer">
            <span className="font-body text-body-md">Daily 08:00 AM Kanji &amp; SRS Reminder</span>
            <input
              type="checkbox"
              checked={user.dailyReminder}
              onChange={(e) => onUpdateUser({ dailyReminder: e.target.checked })}
              className="rounded-xs text-light-primary w-4 h-4 accent-light-primary"
            />
          </label>
          <label className="flex items-center justify-between p-3 bg-washi-white border border-ink-black rounded-sm cursor-pointer">
            <span className="font-body text-body-md">Voice Room &amp; Study Group Alerts</span>
            <input
              type="checkbox"
              checked={user.voiceRoomAlerts}
              onChange={(e) => onUpdateUser({ voiceRoomAlerts: e.target.checked })}
              className="rounded-xs text-light-primary w-4 h-4 accent-light-primary"
            />
          </label>
        </div>

        <div className="bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-ink-black mb-1">
              Data Export &amp; Account Control
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Download your personal vocabulary, kanji mastery history, and study logs anytime, or
              reset your local workspace.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-deep-indigo text-pure-white rounded-sm font-label text-label-md hover:opacity-90"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export Study Data (JSON)</span>
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="px-4 py-2 bg-pure-white border border-light-error text-light-error rounded-sm font-label text-label-md hover:bg-light-error-container"
            >
              Reset Workspace
            </button>
          </div>
          {exportNotice && (
            <p className="font-body text-body-sm text-light-success">
              Study data exported as nihongo-journey-study-data.json.
            </p>
          )}
        </div>
      </section>

      {/* Certificate Modal */}
      {showCertModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-ink-black/60 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg bg-washi-white border-2 border-ink-black rounded-lg p-8 flex flex-col items-center text-center gap-4 relative">
            <button
              type="button"
              onClick={() => setShowCertModal(false)}
              aria-label="Close certificate"
              className="absolute top-4 right-4 text-ink-black hover:text-light-primary"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 bg-japanese-vermilion text-pure-white rounded-sm flex items-center justify-center">
              <Award className="w-6 h-6" aria-hidden="true" />
            </div>
            <span className="font-label text-label-sm text-deep-indigo tracking-wide">
              Platform Completion Certificate
            </span>
            <h3 className="font-headline text-headline-lg text-ink-black">
              JLPT N5 Foundations
            </h3>
            <p className="font-body text-body-md text-ink-black">
              Awarded to <strong>{user.name}</strong> for completing all N5 units, 103 core Kanji,
              and achieving 92% on the Nihongo Journey mock benchmark.
            </p>
            <div className="w-full pt-4 border-t border-hairline flex justify-between font-label text-label-sm text-light-on-surface-variant">
              <span>Nihongo Journey · 日本語の旅</span>
              <span>Not official JEES JLPT credential</span>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showDeleteModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-ink-black/60 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-pure-white border border-ink-black rounded-lg p-6 flex flex-col gap-4">
            <h3 className="font-headline text-headline-md text-ink-black">
              Reset Local Workspace?
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              This will restore default demo preferences and clear completed tasks saved in this
              browser.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 bg-washi-white border border-ink-black rounded-sm font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  onResetWorkspace();
                }}
                className="px-4 py-2 bg-light-error text-pure-white rounded-sm font-label text-label-md"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={onSignOut}
        className="self-start px-6 py-2.5 min-h-[44px] border border-ink-black rounded-sm font-label text-label-lg"
      >
        Sign Out
      </button>
    </div>
  );
}
===== END FILE: src/pages/ProgressSettings.tsx =====

===== BEGIN FILE: src/routes/auth.ts =====
import { Router } from 'express';
import { rateLimit, MemoryStore } from 'express-rate-limit';
import { ZodError } from 'zod';
import { prisma } from '../lib/prisma';
import { hashPassword, verifyPassword } from '../auth/password';
import { loginSchema, registerSchema } from '../auth/validation';
import { createSession, revokeSession, findSessionUser } from '../auth/session';
import { requireSameOrigin } from '../auth/middleware';
import { toUserDto } from '../auth/userDto';

export const authRouter = Router();
export const authStore = new MemoryStore();
// Compared against when the email is unknown, so both failures take similar time.
const dummyHash = hashPassword('not-a-real-password');
const authLimiter = rateLimit({
  store: authStore,
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
});

authRouter.use(requireSameOrigin);

authRouter.post('/register', authLimiter, async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body);
    const email = input.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await hashPassword(input.password);
    const paceLabel = input.dailyMinutesGoal <= 15
      ? '15 min · Light'
      : input.dailyMinutesGoal <= 30
        ? '30 min · Steady'
        : '60 min · Intensive';

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        profile: {
          create: {
            displayName: input.name,
            currentLevel: 'N5',
            targetLevel: input.targetLevel,
            dailyMinutesGoal: input.dailyMinutesGoal,
            paceLabel,
          },
        },
      },
      include: { profile: true },
    });

    await createSession(user.id, req, res);
    res.status(201).json({ user: toUserDto(user) });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ error: 'Please check the submitted details.', issues: error.flatten() });
      return;
    }
    // Two simultaneous registrations: the unique index rejects the second.
    if ((error as { code?: string }).code === 'P2002') {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    next(error);
  }
});

authRouter.post('/login', authLimiter, async (req, res, next) => {
  try {
    const input = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
      include: { profile: true },
    });

    const passwordOk = await verifyPassword(user?.passwordHash ?? (await dummyHash), input.password);
    if (!user || user.status !== 'ACTIVE' || !passwordOk) {
      res.status(401).json({ error: 'Email or password is incorrect.' });
      return;
    }

    await createSession(user.id, req, res);
    res.json({ user: toUserDto(user) });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ error: 'Please check your email and password.' });
      return;
    }
    next(error);
  }
});

authRouter.post('/logout', async (req, res, next) => {
  try {
    await revokeSession(req, res);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

authRouter.get('/me', async (req, res, next) => {
  try {
    const user = await findSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Not signed in.' });
      return;
    }
    res.json({ user: toUserDto(user) });
  } catch (error) {
    next(error);
  }
});
===== END FILE: src/routes/auth.ts =====

===== BEGIN FILE: src/routes/onboarding.ts =====
import { Router } from 'express';
import { ZodError } from 'zod';
import { rateLimit } from 'express-rate-limit';
import { prisma } from '../lib/prisma';
import { requireAuth, requireSameOrigin } from '../auth/middleware';
import { findSessionUser } from '../auth/session';
import { onboardingSchema, placementSubmissionSchema, profileUpdateSchema } from '../auth/validation';
import { toUserDto } from '../auth/userDto';

export const onboardingRouter = Router();

const placementQuestions = [
  { id: 'p1', prompt: 'Choose the correct reading for 学生.', choices: [{ id: 'a', text: 'がくせい' }, { id: 'b', text: 'がくしょう' }, { id: 'c', text: 'まなせい' }], answer: 'a', level: 'N5' as const },
  { id: 'p2', prompt: '私は毎日学校___行きます。', choices: [{ id: 'a', text: 'を' }, { id: 'b', text: 'に' }, { id: 'c', text: 'で' }], answer: 'b', level: 'N5' as const },
  { id: 'p3', prompt: '昨日、映画を___。', choices: [{ id: 'a', text: '見ます' }, { id: 'b', text: '見ました' }, { id: 'c', text: '見ません' }], answer: 'b', level: 'N5' as const },
  { id: 'p4', prompt: '雨が降っている___、出かけません。', choices: [{ id: 'a', text: 'ので' }, { id: 'b', text: 'まで' }, { id: 'c', text: 'しか' }], answer: 'a', level: 'N4' as const },
  { id: 'p5', prompt: 'この本は思った___難しくなかった。', choices: [{ id: 'a', text: 'ほど' }, { id: 'b', text: 'だけ' }, { id: 'c', text: 'ばかり' }], answer: 'a', level: 'N4' as const },
];

onboardingRouter.use(requireSameOrigin);

onboardingRouter.get('/placement', (_req, res) => {
  res.json({
    questions: placementQuestions.map(({ answer: _answer, ...question }) => question),
  });
});

onboardingRouter.post('/placement', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, message: { error: 'Too many attempts. Please try again later.' } }), async (req, res, next) => {
  try {
    const input = placementSubmissionSchema.parse(req.body);
    const submitted = new Map(input.answers.map((answer) => [answer.questionId, answer.choiceId]));

    if (submitted.size !== placementQuestions.length || placementQuestions.some((q) => !submitted.has(q.id))) {
      res.status(400).json({ error: 'Answer each placement question exactly once.' });
      return;
    }

    const score = placementQuestions.reduce(
      (total, question) => total + (submitted.get(question.id) === question.answer ? 1 : 0),
      0,
    );
    const recommendedLevel = score >= 4 ? 'N4' : 'N5';
    const sessionUser = await findSessionUser(req);
    if (!sessionUser) {
      res.json({ score, totalQuestions: placementQuestions.length, recommendedLevel });
      return;
    }

    const [, user] = await prisma.$transaction([
      prisma.placementAttempt.create({
        data: {
          userId: sessionUser.id,
          score,
          totalQuestions: placementQuestions.length,
          recommendedLevel,
          answers: input.answers,
        },
      }),
      prisma.user.update({
        where: { id: sessionUser.id },
        data: { profile: { update: { currentLevel: recommendedLevel } } },
        include: { profile: true },
      }),
    ]);

    res.json({ score, totalQuestions: placementQuestions.length, recommendedLevel, user: toUserDto(user) });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ error: 'Please submit all five placement answers.', issues: error.flatten() });
      return;
    }
    next(error);
  }
});

onboardingRouter.post('/complete', requireAuth, async (req, res, next) => {
  try {
    const input = onboardingSchema.parse(req.body);
    const userId = res.locals.authUser.id as string;
    const paceLabel = input.dailyMinutesGoal <= 15
      ? '15 min · Light'
      : input.dailyMinutesGoal <= 30
        ? '30 min · Steady'
        : '60 min · Intensive';

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        profile: {
          update: {
            targetLevel: input.targetLevel,
            dailyMinutesGoal: input.dailyMinutesGoal,
            paceLabel,
            onboardingCompletedAt: new Date(),
          },
        },
      },
      include: { profile: true },
    });

    res.json({ user: toUserDto(user) });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ error: 'Please check your onboarding selections.', issues: error.flatten() });
      return;
    }
    next(error);
  }
});

onboardingRouter.patch('/profile', requireAuth, async (req, res, next) => {
  try {
    const input = profileUpdateSchema.parse(req.body);
    const userId = res.locals.authUser.id as string;
    const { name, ...profileFields } = input;

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        profile: {
          update: {
            ...profileFields,
            ...(name ? { displayName: name } : {}),
            ...(profileFields.dailyMinutesGoal
              ? {
                  paceLabel: profileFields.dailyMinutesGoal <= 15
                    ? '15 min · Light'
                    : profileFields.dailyMinutesGoal <= 30
                      ? '30 min · Steady'
                      : '60 min · Intensive',
                }
              : {}),
          },
        },
      },
      include: { profile: true },
    });

    res.json({ user: toUserDto(user) });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ error: 'Please check the profile fields.', issues: error.flatten() });
      return;
    }
    next(error);
  }
});
===== END FILE: src/routes/onboarding.ts =====

===== BEGIN FILE: src/routes/paths.ts =====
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
===== END FILE: src/routes/paths.ts =====

===== BEGIN FILE: src/services/paths.ts =====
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
===== END FILE: src/services/paths.ts =====

===== BEGIN FILE: tests/LearningPaths.test.tsx =====
// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LearningPaths } from '../src/pages/LearningPaths';
import { authApi } from '../src/lib/authApi';

const content = { level: 'N5', tabLabel: 'N5 Beginner', title: 'From the database', topics: [] } as never;
const paths = (startedAt: string | null) => ({ paths: [{ level: 'N5' as const, content, startedAt }] });
const show = (onStartPath = vi.fn()) => render(<LearningPaths onStartPath={onStartPath} onNavigate={vi.fn()} />);

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('LearningPaths page', () => {
  it('shows loading, then API data, and starts the path', async () => {
    vi.spyOn(authApi, 'paths').mockResolvedValue(paths(null));
    const onStart = vi.fn();
    show(onStart);
    expect(screen.getByRole('status').textContent).toContain('Loading');
    await screen.findByText('From the database');
    fireEvent.click(screen.getByText('Start This Path'));
    expect(onStart).toHaveBeenCalledWith('N5');
  });
  it('shows the empty state', async () => {
    vi.spyOn(authApi, 'paths').mockResolvedValue({ paths: [] });
    show();
    await screen.findByText('No learning paths are available yet.');
  });
  it('shows an error and retries', async () => {
    vi.spyOn(authApi, 'paths').mockRejectedValueOnce(new Error()).mockResolvedValue(paths('2026-01-01'));
    show();
    fireEvent.click(await screen.findByText('Retry'));
    await screen.findByText('Continue This Path');
  });
  it('reports a failed start', async () => {
    vi.spyOn(authApi, 'paths').mockResolvedValue(paths(null));
    show(vi.fn().mockRejectedValue(new Error()));
    fireEvent.click(await screen.findByText('Start This Path'));
    expect((await screen.findByRole('alert')).textContent).toContain('Could not start');
  });
});
===== END FILE: tests/LearningPaths.test.tsx =====

===== BEGIN FILE: tests/auth.integration.test.ts =====
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { app } from '../server';
import { authStore } from '../src/routes/auth';

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) throw new Error('TEST_DATABASE_URL is required for integration tests.');
const database = (url?: string) => url && new URL(url).pathname;
if (database(testUrl) === database(process.env.DATABASE_URL)) throw new Error('Refusing to run tests against DATABASE_URL.');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: testUrl }) });
beforeAll(async () => {
  await prisma.$connect();
  await prisma.placementAttempt.deleteMany();
  await prisma.session.deleteMany();
  await prisma.learnerProfile.deleteMany();
  await prisma.user.deleteMany();
});

beforeEach(async () => {
  await authStore.resetAll();
  await prisma.placementAttempt.deleteMany();
  await prisma.session.deleteMany();
  await prisma.learnerProfile.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('authentication and onboarding API', () => {
  it('registers a user, hashes the password and sets an HttpOnly session cookie', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Test Learner',
      email: 'TEST@example.com',
      password: 'a-strong-test-password',
      targetLevel: 'N4',
      dailyMinutesGoal: 30,
    });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe('test@example.com');
    expect(response.body.user.targetLevel).toBe('N4');
    expect(response.body.user.passwordHash).toBeUndefined();

    const cookie = response.headers['set-cookie']?.[0] ?? '';
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');

    const stored = await prisma.user.findUnique({ where: { email: 'test@example.com' } });
    expect(stored?.passwordHash).not.toBe('a-strong-test-password');
    expect(stored?.passwordHash).toMatch(/^\$argon2id\$/);
  });

  it('rejects duplicate registration and weak passwords', async () => {
    const payload = { name: 'Test Learner', email: 'same@example.com', password: 'a-strong-test-password' };
    expect((await request(app).post('/api/auth/register').send(payload)).status).toBe(201);
    expect((await request(app).post('/api/auth/register').send(payload)).status).toBe(409);
    expect((await request(app).post('/api/auth/register').send({ ...payload, email: 'weak@example.com', password: 'short' })).status).toBe(400);
  });

  it('logs in, restores the session and revokes it on logout', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Test Learner',
      email: 'learner@example.com',
      password: 'a-strong-test-password',
      targetLevel: 'N5',
      dailyMinutesGoal: 15,
    });

    const login = await request(app).post('/api/auth/login').send({
      email: 'LEARNER@example.com',
      password: 'a-strong-test-password',
    });
    expect(login.status).toBe(200);

    const cookie = login.headers['set-cookie']?.[0];
    expect(cookie).toBeTruthy();

    const me = await request(app).get('/api/auth/me').set('Cookie', cookie);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('learner@example.com');

    const logout = await request(app).post('/api/auth/logout').set('Cookie', cookie);
    expect(logout.status).toBe(204);

    expect((await request(app).get('/api/auth/me').set('Cookie', cookie)).status).toBe(401);
  });

  it('does not reveal whether an email exists on failed login', async () => {
    const missing = await request(app).post('/api/auth/login').send({ email: 'none@example.com', password: 'bad-password' });
    expect(missing.status).toBe(401);
    expect(missing.body.error).toBe('Email or password is incorrect.');
  });

  it('persists onboarding and evaluates all five placement answers', async () => {
    const register = await request(app).post('/api/auth/register').send({
      name: 'Placement Learner',
      email: 'placement@example.com',
      password: 'a-strong-test-password',
      targetLevel: 'N5',
      dailyMinutesGoal: 15,
    });
    const cookie = register.headers['set-cookie']?.[0];

    const questions = await request(app).get('/api/onboarding/placement').set('Cookie', cookie);
    expect(questions.status).toBe(200);
    expect(questions.body.questions).toHaveLength(5);
    expect(questions.body.questions[0].answer).toBeUndefined();

    const placement = await request(app).post('/api/onboarding/placement').set('Cookie', cookie).send({
      answers: [
        { questionId: 'p1', choiceId: 'a' },
        { questionId: 'p2', choiceId: 'b' },
        { questionId: 'p3', choiceId: 'b' },
        { questionId: 'p4', choiceId: 'a' },
        { questionId: 'p5', choiceId: 'a' },
      ],
    });
    expect(placement.status).toBe(200);
    expect(placement.body.score).toBe(5);
    expect(placement.body.recommendedLevel).toBe('N4');

    const completed = await request(app).post('/api/onboarding/complete').set('Cookie', cookie).send({
      targetLevel: 'N3',
      dailyMinutesGoal: 60,
    });
    expect(completed.status).toBe(200);
    expect(completed.body.user.targetLevel).toBe('N3');
    expect(completed.body.user.dailyMinutesGoal).toBe(60);
    expect(completed.body.user.onboardingCompleted).toBe(true);
  });

  it('blocks cross-origin state-changing requests', async () => {
    process.env.APP_ORIGIN = 'http://localhost:3000';
    const response = await request(app)
      .post('/api/auth/register')
      .set('Origin', 'https://attacker.example')
      .send({ name: 'Bad Actor', email: 'bad@example.com', password: 'a-strong-test-password' });
    expect(response.status).toBe(403);
  });
});

const account = { name: 'Edge Learner', email: 'edge@example.com', password: 'a-strong-test-password' };
const signUp = async () => {
  const response = await request(app).post('/api/auth/register').send(account);
  return { id: response.body.user.id as string, cookie: response.headers['set-cookie'][0] };
};

describe('hardening', () => {
  it('rejects unauthenticated and forged-cookie requests', async () => {
    for (const cookie of ['', `kihon_session=${'x'.repeat(43)}`]) {
      for (const [method, url] of [['get', '/api/auth/me'], ['post', '/api/onboarding/complete'], ['patch', '/api/onboarding/profile'], ['post', '/api/sensei']] as const) {
        expect((await request(app)[method](url).set('Cookie', cookie).send({})).status).toBe(401);
      }
    }
  });

  it('expires sessions, removes them, and still allows logout', async () => {
    const { cookie } = await signUp();
    await prisma.session.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    expect((await request(app).get('/api/auth/me').set('Cookie', cookie)).status).toBe(401);
    expect(await prisma.session.count()).toBe(0);
    expect((await request(app).post('/api/auth/logout').set('Cookie', cookie)).status).toBe(204);
  });

  it('handles concurrent use of an expired session without errors', async () => {
    const { cookie } = await signUp();
    await prisma.session.updateMany({ data: { expiresAt: new Date(0) } });
    const all = await Promise.all(Array.from({ length: 5 }, () => request(app).get('/api/auth/me').set('Cookie', cookie)));
    expect(all.map((r) => r.status)).toEqual([401, 401, 401, 401, 401]);
  });

  it('rotates the session on sign-in and blocks suspended users', async () => {
    const { id, cookie } = await signUp();
    await request(app).post('/api/auth/login').set('Cookie', cookie).send(account);
    expect((await request(app).get('/api/auth/me').set('Cookie', cookie)).status).toBe(401);
    await prisma.user.update({ where: { id }, data: { status: 'SUSPENDED' } });
    expect((await request(app).post('/api/auth/login').send(account)).status).toBe(401);
  });

  it('returns one 201 and one 409 for simultaneous registrations', async () => {
    const both = await Promise.all([1, 2].map(() => request(app).post('/api/auth/register').send(account)));
    expect(both.map((r) => r.status).sort()).toEqual([201, 409]);
  });

  it('validates input, ignores role changes and persists the profile', async () => {
    const { id, cookie } = await signUp();
    const patch = (body: object) => request(app).patch('/api/onboarding/profile').set('Cookie', cookie).send(body);
    expect((await patch({ dailyMinutesGoal: 9999 })).status).toBe(400);
    expect((await patch({ role: 'ADMIN' })).status).toBe(400);
    expect((await patch({ role: 'ADMIN', dailyReminder: false })).body.user).toMatchObject({ role: 'USER', dailyReminder: false });
    expect((await request(app).get('/api/auth/me').set('Cookie', cookie)).body.user.dailyReminder).toBe(false);
    const short = await request(app).post('/api/onboarding/placement').send({ answers: [] });
    expect(short.status).toBe(400);
    await expect(prisma.user.update({ where: { id }, data: { email: 'UPPER@example.com' } })).rejects.toThrow();
  });

  it('returns safe errors and security headers', async () => {
    const bad = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{oops');
    expect(bad.status).toBe(400);
    expect(bad.headers['x-content-type-options']).toBe('nosniff');
    expect(bad.headers['cache-control']).toBe('no-store');
    expect((await request(app).get('/api/nope')).status).toBe(404);
  });

  it('rate limits repeated sign-in attempts', async () => {
    let status = 0;
    for (let i = 0; i < 11; i++) status = (await request(app).post('/api/auth/login').send(account)).status;
    expect(status).toBe(429);
  });
});
===== END FILE: tests/auth.integration.test.ts =====

===== BEGIN FILE: tests/paths.integration.test.ts =====
import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../server';
import { authStore } from '../src/routes/auth';
import { prisma } from '../src/lib/prisma';

beforeEach(async () => {
  await authStore.resetAll();
  await prisma.user.deleteMany();
});

const signUp = async (email: string) =>
  (await request(app).post('/api/auth/register').send({ name: 'Learner', email, password: 'a-strong-test-password' })).headers['set-cookie'][0];
const list = (cookie = '') => request(app).get('/api/paths').set('Cookie', cookie);
const start = (level: string, cookie = '') => request(app).post(`/api/paths/${level}/start`).set('Cookie', cookie);

describe('learning paths API', () => {
  it('lists five paths from the database, N5 first', async () => {
    const res = await list();
    expect(res.body.paths.map((p: { level: string }) => p.level)).toEqual(['N5', 'N4', 'N3', 'N2', 'N1']);
    expect(res.body.paths[0]).toMatchObject({ startedAt: null, content: { title: 'Foundation & Everyday Japanese' } });
  });
  it('requires sign-in, a valid level and the same origin', async () => {
    expect((await start('N5')).status).toBe(401);
    const cookie = await signUp('a@example.com');
    expect((await start('N9', cookie)).status).toBe(400);
    expect((await start('N5', cookie).set('Origin', 'https://attacker.example')).status).toBe(403);
  });
  it('persists a start once, even when submitted twice at the same time', async () => {
    const cookie = await signUp('a@example.com');
    const both = await Promise.all([start('N3', cookie), start('N3', cookie)]);
    expect(both.map((r) => r.status)).toEqual([200, 200]);
    expect(await prisma.pathEnrollment.count()).toBe(1);
    expect(both[0].body.user.level).toBe('N3');
    expect((await list(cookie)).body.paths[2].startedAt).toBeTruthy();
  });
  it('never shows one learner another learner’s enrollment', async () => {
    await start('N4', await signUp('a@example.com'));
    const other = await list(await signUp('b@example.com'));
    expect(other.body.paths.every((p: { startedAt: unknown }) => p.startedAt === null)).toBe(true);
  });
});
===== END FILE: tests/paths.integration.test.ts =====

===== BEGIN FILE: vitest.config.ts =====
import 'dotenv/config';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.{ts,tsx}'],
    testTimeout: 15000,
    hookTimeout: 15000,
    fileParallelism: false,
  },
});
===== END FILE: vitest.config.ts =====
