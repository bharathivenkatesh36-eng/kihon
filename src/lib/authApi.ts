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
