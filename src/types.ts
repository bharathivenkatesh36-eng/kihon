export type RouteId =
  | 'home'
  | 'paths'
  | 'auth'
  | 'dashboard'
  | 'kanji'
  | 'studio'
  | 'quiz'
  | 'community'
  | 'sensei'
  | 'settings'
  | 'admin';

export type JLPTLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export type KanjiTab = 'kanji' | 'kana' | 'ime';

export interface UserProfile {
  name: string;
  email: string;
  level: JLPTLevel;
  dailyMinutesGoal: number;
  paceLabel: string;
  streakDays: number;
  xp: number;
  kanjiMastered: number;
  dailyReminder: boolean;
  voiceRoomAlerts: boolean;
  offlinePacks: string[];
}

export interface KanjiEntry {
  ch: string;
  on: string;
  kun: string;
  mean: string;
  strokes: number;
  level: string;
  jlpt: 'N5' | 'N4' | 'N3';
  rad: string;
}

export interface VocabEntry {
  id: string;
  word: string;
  reading: string;
  pitchLabel: string;
  pitchSteps: number[]; // 0 = low, 1 = high
  meaning: string;
  exampleJp: string;
  exampleEn: string;
  level: JLPTLevel;
  register: string;
}

export interface SenseiCard {
  title: string;
  explanation: string;
  exampleJp: string;
  exampleEn: string;
}

export interface SenseiPitch {
  word: string;
  reading: string;
  patternName: string;
  moraPattern: string;
  note: string;
}

export interface SenseiReply {
  badge: string;
  summary: string;
  cards: SenseiCard[];
  pitchAccent?: SenseiPitch;
}

export interface CurriculumUnit {
  id: string;
  title: string;
  level: JLPTLevel;
  kanjiCount: number;
  vocabCount: number;
  mediaNote: string;
  status: 'Published' | 'In Review' | 'Draft';
}

export interface ModerationItem {
  id: string;
  title: string;
  description: string;
  applicant: string;
  status: 'pending' | 'approved' | 'dismissed';
}
