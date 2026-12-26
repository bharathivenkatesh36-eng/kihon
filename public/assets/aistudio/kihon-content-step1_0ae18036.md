# Kihon Sensei: content foundation, step 1
Write each of the 10 files below to its path in the repo root, replacing it completely.
Do NOT save or commit this Markdown file anywhere in the repository, including public/.

- SETUP.md
- package.json
- prisma/migrations/20261226000000_content_foundation/migration.sql
- prisma/schema.prisma
- scripts/admin.ts
- server.ts
- src/auth/middleware.ts
- src/routes/admin.ts
- src/services/admin.ts
- tests/content.integration.test.ts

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

## Admin access
Register in the app, then run `npm run admin -- you@example.com` (add `--revoke` to undo). There is no web endpoint for this.

## Content migration
`npm run db:deploy` adds the content tables only.
===== END FILE: SETUP.md =====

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
    "admin": "tsx scripts/admin.ts",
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

===== BEGIN FILE: prisma/migrations/20261226000000_content_foundation/migration.sql =====
CREATE TYPE "LessonCategory" AS ENUM ('FOUNDATION','N5','N4');
CREATE TYPE "Permission" AS ENUM ('UNKNOWN','OWNED','GRANTED','OPEN_LICENSE','DENIED');
CREATE TYPE "Verification" AS ENUM ('PENDING','VERIFIED','REJECTED');
CREATE TYPE "AudioCategory" AS ENUM ('CHARACTER','WORD','EXAMPLE','DIALOGUE','LISTENING','GRAMMAR','OTHER');
CREATE TYPE "ExerciseType" AS ENUM ('LISTEN_CHOOSE','KANA_TO_ROMAJI','ROMAJI_TO_KANA','MATCH','ORDER');
CREATE TABLE "Module" ("id" TEXT NOT NULL,"slug" TEXT NOT NULL,"title" TEXT NOT NULL,"category" "LessonCategory" NOT NULL,"position" INTEGER NOT NULL DEFAULT 0,CONSTRAINT "Module_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Lesson" ("id" TEXT NOT NULL,"moduleId" TEXT NOT NULL,"slug" TEXT NOT NULL,"title" TEXT NOT NULL,"objectives" TEXT[] NOT NULL,"position" INTEGER NOT NULL DEFAULT 0,"publishedVersionId" TEXT,"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "Lesson_pkey" PRIMARY KEY ("id"));
CREATE TABLE "LessonSection" ("id" TEXT NOT NULL,"lessonId" TEXT NOT NULL,"position" INTEGER NOT NULL,"heading" TEXT NOT NULL,"body" TEXT NOT NULL,CONSTRAINT "LessonSection_pkey" PRIMARY KEY ("id"));
CREATE TABLE "KanaCharacter" ("id" TEXT NOT NULL,"char" TEXT NOT NULL,"romaji" TEXT NOT NULL,"script" TEXT NOT NULL,"strokeCount" INTEGER NOT NULL,"hint" TEXT NOT NULL DEFAULT '',CONSTRAINT "KanaCharacter_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Vocabulary" ("id" TEXT NOT NULL,"written" TEXT NOT NULL,"reading" TEXT NOT NULL,"romaji" TEXT NOT NULL,"meaning" TEXT NOT NULL,"category" TEXT NOT NULL,CONSTRAINT "Vocabulary_pkey" PRIMARY KEY ("id"));
CREATE TABLE "GrammarPoint" ("id" TEXT NOT NULL,"pattern" TEXT NOT NULL,"explanation" TEXT NOT NULL,"commonMistake" TEXT NOT NULL DEFAULT '',CONSTRAINT "GrammarPoint_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Sentence" ("id" TEXT NOT NULL,"japanese" TEXT NOT NULL,"reading" TEXT NOT NULL,"english" TEXT NOT NULL,CONSTRAINT "Sentence_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Dialogue" ("id" TEXT NOT NULL,"lessonId" TEXT NOT NULL,"title" TEXT NOT NULL,"position" INTEGER NOT NULL DEFAULT 0,CONSTRAINT "Dialogue_pkey" PRIMARY KEY ("id"));
CREATE TABLE "DialogueLine" ("id" TEXT NOT NULL,"dialogueId" TEXT NOT NULL,"position" INTEGER NOT NULL,"speaker" TEXT NOT NULL,"japanese" TEXT NOT NULL,"reading" TEXT NOT NULL,"english" TEXT NOT NULL,CONSTRAINT "DialogueLine_pkey" PRIMARY KEY ("id"));
CREATE TABLE "Exercise" ("id" TEXT NOT NULL,"lessonId" TEXT NOT NULL,"position" INTEGER NOT NULL,"type" "ExerciseType" NOT NULL,"prompt" TEXT NOT NULL,"data" JSONB NOT NULL,"answer" JSONB NOT NULL,"explanation" TEXT NOT NULL DEFAULT '',CONSTRAINT "Exercise_pkey" PRIMARY KEY ("id"));
CREATE TABLE "LessonKana" ("lessonId" TEXT NOT NULL,"kanaId" TEXT NOT NULL,"position" INTEGER NOT NULL DEFAULT 0,CONSTRAINT "LessonKana_pkey" PRIMARY KEY ("lessonId","kanaId"));
CREATE TABLE "LessonVocabulary" ("lessonId" TEXT NOT NULL,"vocabularyId" TEXT NOT NULL,"position" INTEGER NOT NULL DEFAULT 0,CONSTRAINT "LessonVocabulary_pkey" PRIMARY KEY ("lessonId","vocabularyId"));
CREATE TABLE "LessonGrammar" ("lessonId" TEXT NOT NULL,"grammarId" TEXT NOT NULL,"position" INTEGER NOT NULL DEFAULT 0,CONSTRAINT "LessonGrammar_pkey" PRIMARY KEY ("lessonId","grammarId"));
CREATE TABLE "LessonSentence" ("lessonId" TEXT NOT NULL,"sentenceId" TEXT NOT NULL,"position" INTEGER NOT NULL DEFAULT 0,CONSTRAINT "LessonSentence_pkey" PRIMARY KEY ("lessonId","sentenceId"));
CREATE TABLE "MediaAsset" ("id" TEXT NOT NULL,"originalName" TEXT NOT NULL,"storageKey" TEXT,"sha256" TEXT,"mimeType" TEXT,"bytes" INTEGER,"durationSec" DOUBLE PRECISION,"category" "AudioCategory" NOT NULL DEFAULT 'OTHER',"language" TEXT NOT NULL DEFAULT 'ja',"speaker" TEXT NOT NULL DEFAULT '',"rightsHolder" TEXT NOT NULL DEFAULT '',"permission" "Permission" NOT NULL DEFAULT 'UNKNOWN',"permissionNote" TEXT NOT NULL DEFAULT '',"licence" TEXT NOT NULL DEFAULT '',"expiresAt" TIMESTAMP(3),"verification" "Verification" NOT NULL DEFAULT 'PENDING',"verifiedById" TEXT,"transcript" TEXT NOT NULL DEFAULT '',"sourceCollection" TEXT NOT NULL DEFAULT '',"lessonNumber" INTEGER,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id"));
CREATE TABLE "MediaLink" ("id" TEXT NOT NULL,"assetId" TEXT NOT NULL,"position" INTEGER NOT NULL DEFAULT 0,"kanaId" TEXT,"vocabularyId" TEXT,"sentenceId" TEXT,"dialogueLineId" TEXT,"exerciseId" TEXT,"startMs" INTEGER,"endMs" INTEGER,CONSTRAINT "MediaLink_pkey" PRIMARY KEY ("id"));
CREATE TABLE "LessonVersion" ("id" TEXT NOT NULL,"lessonId" TEXT NOT NULL,"number" INTEGER NOT NULL,"snapshot" JSONB NOT NULL,"publishedById" TEXT,"publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"japaneseReviewer" TEXT NOT NULL,CONSTRAINT "LessonVersion_pkey" PRIMARY KEY ("id"));
CREATE TABLE "LessonAsset" ("versionId" TEXT NOT NULL,"assetId" TEXT NOT NULL,CONSTRAINT "LessonAsset_pkey" PRIMARY KEY ("versionId","assetId"));
CREATE TABLE "LessonProgress" ("userId" TEXT NOT NULL,"lessonId" TEXT NOT NULL,"versionId" TEXT NOT NULL,"lastSection" INTEGER NOT NULL DEFAULT 0,"bestScore" INTEGER NOT NULL DEFAULT 0,"completedAt" TIMESTAMP(3),"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "LessonProgress_pkey" PRIMARY KEY ("userId","lessonId"));
CREATE TABLE "QuizAttempt" ("id" TEXT NOT NULL,"userId" TEXT NOT NULL,"versionId" TEXT NOT NULL,"score" INTEGER NOT NULL,"total" INTEGER NOT NULL,"answers" JSONB NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "QuizAttempt_pkey" PRIMARY KEY ("id"));
CREATE TABLE "ContentAudit" ("id" TEXT NOT NULL,"actorId" TEXT,"action" TEXT NOT NULL,"targetType" TEXT NOT NULL,"targetId" TEXT NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "ContentAudit_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "Module_slug_key" ON "Module"("slug");
CREATE INDEX "Lesson_moduleId_idx" ON "Lesson"("moduleId");
CREATE UNIQUE INDEX "Lesson_slug_key" ON "Lesson"("slug");
CREATE UNIQUE INDEX "Lesson_publishedVersionId_key" ON "Lesson"("publishedVersionId");
CREATE INDEX "LessonSection_lessonId_idx" ON "LessonSection"("lessonId");
CREATE UNIQUE INDEX "KanaCharacter_char_key" ON "KanaCharacter"("char");
CREATE UNIQUE INDEX "Vocabulary_written_reading_key" ON "Vocabulary"("written","reading");
CREATE INDEX "Dialogue_lessonId_idx" ON "Dialogue"("lessonId");
CREATE INDEX "DialogueLine_dialogueId_idx" ON "DialogueLine"("dialogueId");
CREATE INDEX "Exercise_lessonId_idx" ON "Exercise"("lessonId");
CREATE UNIQUE INDEX "MediaAsset_sha256_key" ON "MediaAsset"("sha256");
CREATE INDEX "MediaAsset_verifiedById_idx" ON "MediaAsset"("verifiedById");
CREATE INDEX "MediaLink_assetId_idx" ON "MediaLink"("assetId");
CREATE INDEX "MediaLink_kanaId_idx" ON "MediaLink"("kanaId");
CREATE INDEX "MediaLink_vocabularyId_idx" ON "MediaLink"("vocabularyId");
CREATE INDEX "MediaLink_sentenceId_idx" ON "MediaLink"("sentenceId");
CREATE INDEX "MediaLink_dialogueLineId_idx" ON "MediaLink"("dialogueLineId");
CREATE INDEX "MediaLink_exerciseId_idx" ON "MediaLink"("exerciseId");
CREATE INDEX "LessonVersion_lessonId_idx" ON "LessonVersion"("lessonId");
CREATE INDEX "LessonVersion_publishedById_idx" ON "LessonVersion"("publishedById");
CREATE UNIQUE INDEX "LessonVersion_lessonId_number_key" ON "LessonVersion"("lessonId","number");
CREATE INDEX "LessonProgress_versionId_idx" ON "LessonProgress"("versionId");
CREATE INDEX "QuizAttempt_userId_idx" ON "QuizAttempt"("userId");
CREATE INDEX "QuizAttempt_versionId_idx" ON "QuizAttempt"("versionId");
CREATE INDEX "ContentAudit_actorId_idx" ON "ContentAudit"("actorId");
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_publishedVersionId_fkey" FOREIGN KEY ("publishedVersionId") REFERENCES "LessonVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "LessonSection" ADD CONSTRAINT "LessonSection_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Dialogue" ADD CONSTRAINT "Dialogue_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "DialogueLine" ADD CONSTRAINT "DialogueLine_dialogueId_fkey" FOREIGN KEY ("dialogueId") REFERENCES "Dialogue"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Exercise" ADD CONSTRAINT "Exercise_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonKana" ADD CONSTRAINT "LessonKana_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonKana" ADD CONSTRAINT "LessonKana_kanaId_fkey" FOREIGN KEY ("kanaId") REFERENCES "KanaCharacter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LessonVocabulary" ADD CONSTRAINT "LessonVocabulary_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonVocabulary" ADD CONSTRAINT "LessonVocabulary_vocabularyId_fkey" FOREIGN KEY ("vocabularyId") REFERENCES "Vocabulary"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LessonGrammar" ADD CONSTRAINT "LessonGrammar_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonGrammar" ADD CONSTRAINT "LessonGrammar_grammarId_fkey" FOREIGN KEY ("grammarId") REFERENCES "GrammarPoint"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LessonSentence" ADD CONSTRAINT "LessonSentence_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonSentence" ADD CONSTRAINT "LessonSentence_sentenceId_fkey" FOREIGN KEY ("sentenceId") REFERENCES "Sentence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "MediaLink" ADD CONSTRAINT "MediaLink_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "MediaAsset"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MediaLink" ADD CONSTRAINT "MediaLink_kanaId_fkey" FOREIGN KEY ("kanaId") REFERENCES "KanaCharacter"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MediaLink" ADD CONSTRAINT "MediaLink_vocabularyId_fkey" FOREIGN KEY ("vocabularyId") REFERENCES "Vocabulary"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MediaLink" ADD CONSTRAINT "MediaLink_sentenceId_fkey" FOREIGN KEY ("sentenceId") REFERENCES "Sentence"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MediaLink" ADD CONSTRAINT "MediaLink_dialogueLineId_fkey" FOREIGN KEY ("dialogueLineId") REFERENCES "DialogueLine"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MediaLink" ADD CONSTRAINT "MediaLink_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "Exercise"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonVersion" ADD CONSTRAINT "LessonVersion_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonVersion" ADD CONSTRAINT "LessonVersion_publishedById_fkey" FOREIGN KEY ("publishedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "LessonAsset" ADD CONSTRAINT "LessonAsset_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "LessonVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonAsset" ADD CONSTRAINT "LessonAsset_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "MediaAsset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LessonProgress" ADD CONSTRAINT "LessonProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonProgress" ADD CONSTRAINT "LessonProgress_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonProgress" ADD CONSTRAINT "LessonProgress_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "LessonVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "QuizAttempt" ADD CONSTRAINT "QuizAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "QuizAttempt" ADD CONSTRAINT "QuizAttempt_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "LessonVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ContentAudit" ADD CONSTRAINT "ContentAudit_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "MediaLink" ADD CONSTRAINT "MediaLink_one_target_check" CHECK (num_nonnulls("kanaId","vocabularyId","sentenceId","dialogueLineId","exerciseId") = 1);
===== END FILE: prisma/migrations/20261226000000_content_foundation/migration.sql =====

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
  MediaAsset_verifiedById MediaAsset[] @relation("MediaAsset_verifiedById")
  LessonVersion_publishedById LessonVersion[] @relation("LessonVersion_publishedById")
  LessonProgress_userId LessonProgress[] @relation("LessonProgress_userId")
  QuizAttempt_userId QuizAttempt[] @relation("QuizAttempt_userId")
  ContentAudit_actorId ContentAudit[] @relation("ContentAudit_actorId")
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

model Module {
  id String @id @default(cuid())
  slug String @unique
  title String
  category LessonCategory
  position Int @default(0)
  Lesson_moduleId Lesson[] @relation("Lesson_moduleId")
}

model Lesson {
  id String @id @default(cuid())
  moduleId String
  module Module @relation("Lesson_moduleId", fields: [moduleId], references: [id], onDelete: Restrict)
  @@index([moduleId])
  slug String @unique
  title String
  objectives String[]
  position Int @default(0)
  publishedVersionId String? @unique
  publishedVersion LessonVersion? @relation("Lesson_publishedVersionId", fields: [publishedVersionId], references: [id], onDelete: SetNull)
  updatedAt DateTime @updatedAt
  LessonSection_lessonId LessonSection[] @relation("LessonSection_lessonId")
  Dialogue_lessonId Dialogue[] @relation("Dialogue_lessonId")
  Exercise_lessonId Exercise[] @relation("Exercise_lessonId")
  LessonKana_lessonId LessonKana[] @relation("LessonKana_lessonId")
  LessonVocabulary_lessonId LessonVocabulary[] @relation("LessonVocabulary_lessonId")
  LessonGrammar_lessonId LessonGrammar[] @relation("LessonGrammar_lessonId")
  LessonSentence_lessonId LessonSentence[] @relation("LessonSentence_lessonId")
  LessonVersion_lessonId LessonVersion[] @relation("LessonVersion_lessonId")
  LessonProgress_lessonId LessonProgress[] @relation("LessonProgress_lessonId")
}

model LessonSection {
  id String @id @default(cuid())
  lessonId String
  lesson Lesson @relation("LessonSection_lessonId", fields: [lessonId], references: [id], onDelete: Cascade)
  @@index([lessonId])
  position Int
  heading String
  body String
}

model KanaCharacter {
  id String @id @default(cuid())
  char String @unique
  romaji String
  script String
  strokeCount Int
  hint String @default("")
  LessonKana_kanaId LessonKana[] @relation("LessonKana_kanaId")
  MediaLink_kanaId MediaLink[] @relation("MediaLink_kanaId")
}

model Vocabulary {
  id String @id @default(cuid())
  written String
  reading String
  romaji String
  meaning String
  category String
  @@unique([written, reading])
  LessonVocabulary_vocabularyId LessonVocabulary[] @relation("LessonVocabulary_vocabularyId")
  MediaLink_vocabularyId MediaLink[] @relation("MediaLink_vocabularyId")
}

model GrammarPoint {
  id String @id @default(cuid())
  pattern String
  explanation String
  commonMistake String @default("")
  LessonGrammar_grammarId LessonGrammar[] @relation("LessonGrammar_grammarId")
}

model Sentence {
  id String @id @default(cuid())
  japanese String
  reading String
  english String
  LessonSentence_sentenceId LessonSentence[] @relation("LessonSentence_sentenceId")
  MediaLink_sentenceId MediaLink[] @relation("MediaLink_sentenceId")
}

model Dialogue {
  id String @id @default(cuid())
  lessonId String
  lesson Lesson @relation("Dialogue_lessonId", fields: [lessonId], references: [id], onDelete: Cascade)
  @@index([lessonId])
  title String
  position Int @default(0)
  DialogueLine_dialogueId DialogueLine[] @relation("DialogueLine_dialogueId")
}

model DialogueLine {
  id String @id @default(cuid())
  dialogueId String
  dialogue Dialogue @relation("DialogueLine_dialogueId", fields: [dialogueId], references: [id], onDelete: Cascade)
  @@index([dialogueId])
  position Int
  speaker String
  japanese String
  reading String
  english String
  MediaLink_dialogueLineId MediaLink[] @relation("MediaLink_dialogueLineId")
}

model Exercise {
  id String @id @default(cuid())
  lessonId String
  lesson Lesson @relation("Exercise_lessonId", fields: [lessonId], references: [id], onDelete: Cascade)
  @@index([lessonId])
  position Int
  type ExerciseType
  prompt String
  data Json
  answer Json
  explanation String @default("")
  MediaLink_exerciseId MediaLink[] @relation("MediaLink_exerciseId")
}

model LessonKana {
  lessonId String
  lesson Lesson @relation("LessonKana_lessonId", fields: [lessonId], references: [id], onDelete: Cascade)
  kanaId String
  kana KanaCharacter @relation("LessonKana_kanaId", fields: [kanaId], references: [id], onDelete: Restrict)
  position Int @default(0)
  @@id([lessonId, kanaId])
}

model LessonVocabulary {
  lessonId String
  lesson Lesson @relation("LessonVocabulary_lessonId", fields: [lessonId], references: [id], onDelete: Cascade)
  vocabularyId String
  vocabulary Vocabulary @relation("LessonVocabulary_vocabularyId", fields: [vocabularyId], references: [id], onDelete: Restrict)
  position Int @default(0)
  @@id([lessonId, vocabularyId])
}

model LessonGrammar {
  lessonId String
  lesson Lesson @relation("LessonGrammar_lessonId", fields: [lessonId], references: [id], onDelete: Cascade)
  grammarId String
  grammar GrammarPoint @relation("LessonGrammar_grammarId", fields: [grammarId], references: [id], onDelete: Restrict)
  position Int @default(0)
  @@id([lessonId, grammarId])
}

model LessonSentence {
  lessonId String
  lesson Lesson @relation("LessonSentence_lessonId", fields: [lessonId], references: [id], onDelete: Cascade)
  sentenceId String
  sentence Sentence @relation("LessonSentence_sentenceId", fields: [sentenceId], references: [id], onDelete: Restrict)
  position Int @default(0)
  @@id([lessonId, sentenceId])
}

model MediaAsset {
  id String @id @default(cuid())
  originalName String
  storageKey String?
  sha256 String? @unique
  mimeType String?
  bytes Int?
  durationSec Float?
  category AudioCategory @default(OTHER)
  language String @default("ja")
  speaker String @default("")
  rightsHolder String @default("")
  permission Permission @default(UNKNOWN)
  permissionNote String @default("")
  licence String @default("")
  expiresAt DateTime?
  verification Verification @default(PENDING)
  verifiedById String?
  verifiedBy User? @relation("MediaAsset_verifiedById", fields: [verifiedById], references: [id], onDelete: SetNull)
  @@index([verifiedById])
  transcript String @default("")
  sourceCollection String @default("")
  lessonNumber Int?
  createdAt DateTime @default(now())
  MediaLink_assetId MediaLink[] @relation("MediaLink_assetId")
  LessonAsset_assetId LessonAsset[] @relation("LessonAsset_assetId")
}

model MediaLink {
  id String @id @default(cuid())
  assetId String
  asset MediaAsset @relation("MediaLink_assetId", fields: [assetId], references: [id], onDelete: Cascade)
  @@index([assetId])
  position Int @default(0)
  kanaId String?
  kana KanaCharacter? @relation("MediaLink_kanaId", fields: [kanaId], references: [id], onDelete: Cascade)
  @@index([kanaId])
  vocabularyId String?
  vocabulary Vocabulary? @relation("MediaLink_vocabularyId", fields: [vocabularyId], references: [id], onDelete: Cascade)
  @@index([vocabularyId])
  sentenceId String?
  sentence Sentence? @relation("MediaLink_sentenceId", fields: [sentenceId], references: [id], onDelete: Cascade)
  @@index([sentenceId])
  dialogueLineId String?
  dialogueLine DialogueLine? @relation("MediaLink_dialogueLineId", fields: [dialogueLineId], references: [id], onDelete: Cascade)
  @@index([dialogueLineId])
  exerciseId String?
  exercise Exercise? @relation("MediaLink_exerciseId", fields: [exerciseId], references: [id], onDelete: Cascade)
  @@index([exerciseId])
  startMs Int?
  endMs Int?
}

model LessonVersion {
  id String @id @default(cuid())
  lessonId String
  lesson Lesson @relation("LessonVersion_lessonId", fields: [lessonId], references: [id], onDelete: Cascade)
  @@index([lessonId])
  number Int
  snapshot Json
  publishedById String?
  publishedBy User? @relation("LessonVersion_publishedById", fields: [publishedById], references: [id], onDelete: SetNull)
  @@index([publishedById])
  publishedAt DateTime @default(now())
  japaneseReviewer String
  @@unique([lessonId, number])
  Lesson_publishedVersionId Lesson? @relation("Lesson_publishedVersionId")
  LessonAsset_versionId LessonAsset[] @relation("LessonAsset_versionId")
  LessonProgress_versionId LessonProgress[] @relation("LessonProgress_versionId")
  QuizAttempt_versionId QuizAttempt[] @relation("QuizAttempt_versionId")
}

model LessonAsset {
  versionId String
  version LessonVersion @relation("LessonAsset_versionId", fields: [versionId], references: [id], onDelete: Cascade)
  assetId String
  asset MediaAsset @relation("LessonAsset_assetId", fields: [assetId], references: [id], onDelete: Restrict)
  @@id([versionId, assetId])
}

model LessonProgress {
  userId String
  user User @relation("LessonProgress_userId", fields: [userId], references: [id], onDelete: Cascade)
  lessonId String
  lesson Lesson @relation("LessonProgress_lessonId", fields: [lessonId], references: [id], onDelete: Cascade)
  versionId String
  version LessonVersion @relation("LessonProgress_versionId", fields: [versionId], references: [id], onDelete: Cascade)
  @@index([versionId])
  lastSection Int @default(0)
  bestScore Int @default(0)
  completedAt DateTime?
  updatedAt DateTime @updatedAt
  @@id([userId, lessonId])
}

model QuizAttempt {
  id String @id @default(cuid())
  userId String
  user User @relation("QuizAttempt_userId", fields: [userId], references: [id], onDelete: Cascade)
  @@index([userId])
  versionId String
  version LessonVersion @relation("QuizAttempt_versionId", fields: [versionId], references: [id], onDelete: Cascade)
  @@index([versionId])
  score Int
  total Int
  answers Json
  createdAt DateTime @default(now())
}

model ContentAudit {
  id String @id @default(cuid())
  actorId String?
  actor User? @relation("ContentAudit_actorId", fields: [actorId], references: [id], onDelete: SetNull)
  @@index([actorId])
  action String
  targetType String
  targetId String
  createdAt DateTime @default(now())
}

enum LessonCategory {
  FOUNDATION
  N5
  N4
}

enum Permission {
  UNKNOWN
  OWNED
  GRANTED
  OPEN_LICENSE
  DENIED
}

enum Verification {
  PENDING
  VERIFIED
  REJECTED
}

enum AudioCategory {
  CHARACTER
  WORD
  EXAMPLE
  DIALOGUE
  LISTENING
  GRAMMAR
  OTHER
}

enum ExerciseType {
  LISTEN_CHOOSE
  KANA_TO_ROMAJI
  ROMAJI_TO_KANA
  MATCH
  ORDER
}
===== END FILE: prisma/schema.prisma =====

===== BEGIN FILE: scripts/admin.ts =====
import 'dotenv/config';
import { setAdmin } from '../src/services/admin';
import { prisma } from '../src/lib/prisma';

const [email, flag] = process.argv.slice(2);
if (!email || (flag && flag !== '--revoke')) {
  console.error('Usage: npm run admin -- you@example.com [--revoke]');
  process.exit(1);
}
setAdmin(email, !flag)
  .then(() => console.log(flag ? 'Admin access removed.' : 'Admin access granted.'))
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
===== END FILE: scripts/admin.ts =====

===== BEGIN FILE: server.ts =====
import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import { authRouter } from './src/routes/auth';
import { onboardingRouter } from './src/routes/onboarding';
import { pathsRouter } from './src/routes/paths';
import { socialRouter } from './src/routes/social';
import { reportsRouter } from './src/routes/reports';
import { adminRouter } from './src/routes/admin';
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
app.use('/api/admin', requireDatabase, adminRouter);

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

/** Use after requireAuth. The role comes from the database session lookup, never from the client. */
export function requireAdmin(_req: Request, res: Response, next: NextFunction) {
  if (res.locals.authUser?.role !== 'ADMIN') {
    res.status(403).json({ error: 'Admin access is required.' });
    return;
  }
  next();
}
===== END FILE: src/auth/middleware.ts =====

===== BEGIN FILE: src/routes/admin.ts =====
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
===== END FILE: src/routes/admin.ts =====

===== BEGIN FILE: src/services/admin.ts =====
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
===== END FILE: src/services/admin.ts =====

===== BEGIN FILE: tests/content.integration.test.ts =====
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../server';
import { authStore } from '../src/routes/auth';
import { setAdmin } from '../src/services/admin';
import { prisma } from '../src/lib/prisma';

async function clean() {
  await prisma.lesson.deleteMany();
  await prisma.module.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.vocabulary.deleteMany();
  await prisma.kanaCharacter.deleteMany();
  await prisma.contentAudit.deleteMany();
  await prisma.user.deleteMany();
}
beforeEach(async () => {
  await authStore.resetAll();
  await clean();
});
afterAll(clean);

const signUp = async () =>
  (await request(app).post('/api/auth/register').send({ name: 'Aki', email: 'aki@example.com', password: 'a-strong-test-password' })).headers['set-cookie'][0];
const summary = (cookie = '') => request(app).get('/api/admin/summary').set('Cookie', cookie);

const lesson = () =>
  prisma.lesson.create({
    data: {
      slug: 'vowels',
      title: 'Five vowels',
      objectives: ['Read the vowels'],
      module: { create: { slug: 'hiragana', title: 'Hiragana', category: 'FOUNDATION' } },
    },
  });

describe('admin access', () => {
  it('refuses visitors and learners, and follows grant and revoke immediately', async () => {
    expect((await summary()).status).toBe(401);
    const cookie = await signUp();
    expect((await summary(cookie)).status).toBe(403);
    await setAdmin('AKI@example.com', true);
    expect((await summary(cookie)).body).toEqual({ modules: 0, lessons: 0, audio: 0, awaitingReview: 0 });
    await setAdmin('aki@example.com', false);
    expect((await summary(cookie)).status).toBe(403);
    expect(await prisma.contentAudit.count()).toBe(2);
  });

  it('will not create an account', async () => {
    await expect(setAdmin('nobody@example.com', true)).rejects.toThrow('No account');
  });
});

describe('content schema', () => {
  it('keeps new audio unpublishable by default', async () => {
    const asset = await prisma.mediaAsset.create({ data: { originalName: 'a.mp3' } });
    expect(asset).toMatchObject({ permission: 'UNKNOWN', verification: 'PENDING', storageKey: null });
  });

  it('requires exactly one target for an audio link', async () => {
    const asset = await prisma.mediaAsset.create({ data: { originalName: 'a.mp3' } });
    const kana = await prisma.kanaCharacter.create({ data: { char: 'あ', romaji: 'a', script: 'hiragana', strokeCount: 3 } });
    const word = await prisma.vocabulary.create({ data: { written: '雨', reading: 'あめ', romaji: 'ame', meaning: 'rain', category: 'noun' } });
    await expect(prisma.mediaLink.create({ data: { assetId: asset.id } })).rejects.toThrow();
    await expect(prisma.mediaLink.create({ data: { assetId: asset.id, kanaId: kana.id, vocabularyId: word.id } })).rejects.toThrow();
    await prisma.mediaLink.create({ data: { assetId: asset.id, kanaId: kana.id } });
  });

  it('stores a whole lesson, and deleting it keeps shared words', async () => {
    const { id } = await lesson();
    const word = await prisma.vocabulary.create({ data: { written: '家', reading: 'いえ', romaji: 'ie', meaning: 'house', category: 'noun' } });
    await prisma.lessonVocabulary.create({ data: { lessonId: id, vocabularyId: word.id } });
    await prisma.dialogue.create({
      data: { lessonId: id, title: 'OK?', DialogueLine_dialogueId: { create: { position: 0, speaker: 'A', japanese: 'いい？', reading: 'いい', english: 'Is it OK?' } } },
    });
    await prisma.exercise.create({ data: { lessonId: id, position: 0, type: 'KANA_TO_ROMAJI', prompt: 'あ', data: {}, answer: 'a' } });
    await expect(prisma.vocabulary.delete({ where: { id: word.id } })).rejects.toThrow();
    await prisma.lesson.delete({ where: { id } });
    expect(await prisma.dialogueLine.count()).toBe(0);
    expect(await prisma.exercise.count()).toBe(0);
    expect(await prisma.vocabulary.count()).toBe(1);
  });

  it('numbers published versions uniquely and tracks the live one', async () => {
    const { id } = await lesson();
    const data = { lessonId: id, number: 1, snapshot: {}, japaneseReviewer: 'Reviewer' };
    const version = await prisma.lessonVersion.create({ data });
    await expect(prisma.lessonVersion.create({ data })).rejects.toThrow();
    await prisma.lesson.update({ where: { id }, data: { publishedVersionId: version.id } });
    await prisma.lessonVersion.delete({ where: { id: version.id } });
    expect((await prisma.lesson.findUniqueOrThrow({ where: { id } })).publishedVersionId).toBeNull();
  });
});
===== END FILE: tests/content.integration.test.ts =====
