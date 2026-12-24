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
