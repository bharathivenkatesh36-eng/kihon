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
