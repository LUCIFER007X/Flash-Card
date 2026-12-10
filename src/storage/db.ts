import Dexie, { type EntityTable } from 'dexie';
import type {
  Card,
  DayPack,
  Language,
  Level,
  ReviewLog,
  UserSettings,
} from '@/domain/types';

export class FlashcardDB extends Dexie {
  languages!: EntityTable<Language, 'id'>;
  levels!: EntityTable<Level, 'id'>;
  dayPacks!: EntityTable<DayPack, 'id'>;
  cards!: EntityTable<Card, 'id'>;
  reviewLogs!: EntityTable<ReviewLog, 'id'>;
  settings!: EntityTable<UserSettings, 'id'>;

  constructor(name: string = 'flashcard-studio-db') {
    super(name);
    this.version(1).stores({
      languages: 'id, code, order',
      levels: 'id, languageId, [languageId+order]',
      dayPacks: 'id, languageId, levelId, [levelId+dayNumber]',
      cards:
        'id, languageId, levelId, dayPackId, [levelId+dayPackId], [levelId+srs.dueAt], createdAt',
      reviewLogs: 'id, cardId, levelId, dayPackId, reviewedAt',
      settings: 'id',
    });
  }
}

export function createFlashcardDb(name?: string): FlashcardDB {
  return new FlashcardDB(name);
}

export const db = createFlashcardDb();
