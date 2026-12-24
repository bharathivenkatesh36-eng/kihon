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
