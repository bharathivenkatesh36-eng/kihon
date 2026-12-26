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
