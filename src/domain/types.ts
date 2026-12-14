export type CardSrsStateName = 'New' | 'Learning' | 'Review' | 'Relearning';

export type RatingValue = 1 | 2 | 3 | 4;

export type StudyMode = 'flip' | 'type' | 'listen';

export type ThemeName = 'kanso-light' | 'mono-dark' | 'apple-warm' | 'apple-emerald';

export type StudyDirection = 'word-first' | 'meaning-first';

export interface Language {
  id: string; // 'jp' | 'en' | 'kr' | 'zh' | custom id
  code: string; // 'JP' | 'EN' | 'KR' | 'ZH'
  name: string; // 'Japanese' | 'English' | 'Korean' | 'Chinese'
  nativeName: string; // '日本語' | 'English' | '한국어' | '中文'
  levelSystem: string; // 'JLPT N5–N1' | 'CEFR A1–C1' | 'TOPIK I–II (Lv.1–6)' | 'HSK 3.0 (Lv.1–9)'
  ttsLang: string; // 'ja-JP' | 'en-US' | 'ko-KR' | 'zh-CN'
  preferredVoiceURI?: string;
  order: number;
}

export interface Level {
  id: string; // e.g. 'jp-n5', 'en-b2', 'kr-t1'
  languageId: string;
  code: string; // 'N5', 'B2', 'Lv.1'
  label: string; // 'N5', 'B2', 'TOPIK 1'
  subtitle: string; // คำอธิบายระดับ (ภาษาไทย)
  order: number;
}

export interface DayPack {
  id: string; // e.g. 'jp-n4-day-1'
  languageId: string;
  levelId: string;
  dayNumber: number; // 1, 2, 3...
  title?: string;
  targetSize: number; // default 10 (5..20)
  createdAt: number;
}

export interface CardSrsState {
  state: CardSrsStateName;
  dueAt: number; // epoch ms
  stability: number;
  difficulty: number;
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  lastReviewAt?: number;
  learningStep?: number;
}

export interface Card {
  id: string;
  languageId: string;
  levelId: string;
  dayPackId: string; // 1 card belongs to exactly 1 DayPack (prevents overlap)
  word: string;
  reading: string; // Kana/Romaji | IPA | Revised Romanization
  pos: string; // Part of speech
  meaning: string; // Thai meaning
  example: string; // Native sentence
  exampleTrans: string; // Thai translation
  srs: CardSrsState;
  bookmarked?: boolean;
  note?: string;
  createdAt: number;
  updatedAt: number;
}

export interface GrammarExample {
  sentence: string;
  reading?: string;
  translation: string;
}

export interface GrammarCloze {
  prompt: string;
  answer: string;
  hint?: string;
}

export type GrammarStatus = 'new' | 'learning' | 'mastered';

export interface GrammarPoint {
  id: string;
  languageId: string;
  levelId: string;
  pattern: string;
  reading?: string;
  formula: string;
  meaning: string;
  explanation: string;
  examples: GrammarExample[];
  cloze?: GrammarCloze;
  status: GrammarStatus;
  srs: CardSrsState;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface ReviewLog {
  id: string;
  cardId: string;
  levelId: string;
  dayPackId: string;
  rating: RatingValue; // 1=Again, 2=Hard, 3=Good, 4=Easy
  mode: StudyMode;
  reviewedAt: number;
}

export interface UserSettings {
  id: 'default';
  theme: ThemeName;
  wordsPerDayPack: number; // default 10 (5..20)
  maxNewPerDay: number; // default 10
  maxReviewsPerDay: number; // default 20
  autoPlayAudio: boolean; // default false
  studyDirection: StudyDirection;
  shaderEnabled?: boolean; // default true
  lastBackupAt?: number;
  updatedAt?: number;
  syncedCatalogLevels?: Record<string, number>;
  syncedGrammarLevels?: Record<string, number>;
}

export interface UndoSnapshot {
  cardId: string;
  previousSrs: CardSrsState;
  reviewLogId: string;
}

export interface RatingPreview {
  rating: RatingValue;
  label: 'Again' | 'Hard' | 'Good' | 'Easy';
  intervalLabel: string;
  nextSrs: CardSrsState;
}

export type DayPackStatus = 'not-started' | 'in-progress' | 'mastered';

export interface DayPackStats {
  dayPack: DayPack;
  totalCards: number;
  masteredCount: number;
  weakCount: number;
  dueCount: number;
  status: DayPackStatus;
}

export interface DailyRoutineQueue {
  cards: Card[];
  dueReviewCount: number;
  totalDueReviewsAvailable: number;
  newCardCount: number;
  cappedReviewOverflow: number;
  backlogWarning: boolean;
}

export interface ParsedWordRow {
  word: string;
  reading: string;
  pos: string;
  meaning: string;
  example: string;
  exampleTrans: string;
}

export interface ImportRowError {
  line: number;
  raw: string;
  reason: string;
}

export interface ImportParseResult {
  rows: ParsedWordRow[];
  errors: ImportRowError[];
}

export interface BackupData {
  languages: Language[];
  levels: Level[];
  dayPacks: DayPack[];
  cards: Card[];
  reviewLogs: ReviewLog[];
  settings: UserSettings;
  grammarPoints?: GrammarPoint[];
}

export interface BackupPayload {
  schemaVersion: 1;
  app: 'flash-card';
  exportedAt: number;
  data: BackupData;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  id: 'default',
  theme: 'kanso-light',
  wordsPerDayPack: 10,
  maxNewPerDay: 10,
  maxReviewsPerDay: 20,
  autoPlayAudio: false,
  studyDirection: 'word-first',
  shaderEnabled: true,
};
