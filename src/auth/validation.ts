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
