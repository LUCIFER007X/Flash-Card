import { planDayPackAssignments } from '@/domain/dayPack';
import { createBackupPayload } from '@/domain/io';
import {
  applyUndoSnapshot,
  createInitialSrsState,
  createUndoSnapshot,
  isMasteredCard,
  reviewCardSrs,
} from '@/domain/srs';
import {
  DEFAULT_USER_SETTINGS,
  type BackupPayload,
  type Card,
  type DayPack,
  type GrammarPoint,
  type GrammarStatus,
  type Language,
  type Level,
  type ParsedWordRow,
  type RatingValue,
  type ReviewLog,
  type StudyMode,
  type UndoSnapshot,
  type UserSettings,
} from '@/domain/types';
import { db, type FlashcardDB } from './db';

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function getLanguages(database: FlashcardDB = db): Promise<Language[]> {
  return database.languages.orderBy('order').toArray();
}

export async function getLevelsByLanguage(
  languageId: string,
  database: FlashcardDB = db,
): Promise<Level[]> {
  const levels = await database.levels.where('languageId').equals(languageId).toArray();
  return levels.sort((a, b) => a.order - b.order);
}

export async function getDayPacksByLevel(
  levelId: string,
  database: FlashcardDB = db,
): Promise<DayPack[]> {
  const packs = await database.dayPacks.where('levelId').equals(levelId).toArray();
  return packs.sort((a, b) => a.dayNumber - b.dayNumber);
}

export async function getCardsByLevel(
  levelId: string,
  database: FlashcardDB = db,
): Promise<Card[]> {
  const cards = await database.cards.where('levelId').equals(levelId).toArray();
  return cards.sort((a, b) => a.createdAt - b.createdAt);
}

export async function getCardsByDayPack(
  dayPackId: string,
  database: FlashcardDB = db,
): Promise<Card[]> {
  const cards = await database.cards.where('dayPackId').equals(dayPackId).toArray();
  return cards.sort((a, b) => a.createdAt - b.createdAt);
}

export async function getCardsByLanguage(
  languageId: string,
  database: FlashcardDB = db,
): Promise<Card[]> {
  const cards = await database.cards.where('languageId').equals(languageId).toArray();
  return cards.sort((a, b) => a.createdAt - b.createdAt);
}

export async function getSettings(database: FlashcardDB = db): Promise<UserSettings> {
  const found = await database.settings.get('default');
  return found ? { ...DEFAULT_USER_SETTINGS, ...found } : { ...DEFAULT_USER_SETTINGS };
}

export async function updateSettings(
  patch: Partial<Omit<UserSettings, 'id'>>,
  database: FlashcardDB = db,
): Promise<UserSettings> {
  const current = await getSettings(database);
  const next: UserSettings = {
    ...current,
    ...patch,
    updatedAt: patch.updatedAt ?? Date.now(),
    id: 'default',
  };
  await database.settings.put(next);
  return next;
}

export async function getAllReviewLogs(database: FlashcardDB = db): Promise<ReviewLog[]> {
  return database.reviewLogs.orderBy('reviewedAt').toArray();
}

export async function getLatestRatingsByLevel(
  levelId: string,
  database: FlashcardDB = db,
): Promise<Record<string, RatingValue>> {
  const logs = await database.reviewLogs.where('levelId').equals(levelId).toArray();
  logs.sort((a, b) => a.reviewedAt - b.reviewedAt);
  const latest: Record<string, RatingValue> = {};
  for (const log of logs) {
    latest[log.cardId] = log.rating;
  }
  return latest;
}

export interface CommitReviewInput {
  cardId: string;
  rating: RatingValue;
  mode: StudyMode;
  nowMs?: number;
}

export interface CommitReviewResult {
  updatedCard: Card;
  reviewLog: ReviewLog;
  undoSnapshot: UndoSnapshot;
}

export async function commitReview(
  input: CommitReviewInput,
  database: FlashcardDB = db,
): Promise<CommitReviewResult> {
  const nowMs = input.nowMs ?? Date.now();
  return database.transaction('rw', database.cards, database.reviewLogs, async () => {
    const existing = await database.cards.get(input.cardId);
    if (!existing) {
      throw new Error(`Card not found: ${input.cardId}`);
    }

    const reviewLogId = generateId('rev');
    const undoSnapshot = createUndoSnapshot(existing, reviewLogId);
    const { nextSrs } = reviewCardSrs(existing.srs, input.rating, nowMs);

    const updatedCard: Card = {
      ...existing,
      srs: nextSrs,
      updatedAt: nowMs,
    };

    const reviewLog: ReviewLog = {
      id: reviewLogId,
      cardId: existing.id,
      levelId: existing.levelId,
      dayPackId: existing.dayPackId,
      rating: input.rating,
      mode: input.mode,
      reviewedAt: nowMs,
    };

    await database.cards.put(updatedCard);
    await database.reviewLogs.add(reviewLog);

    return { updatedCard, reviewLog, undoSnapshot };
  });
}

export async function undoReview(
  snapshot: UndoSnapshot,
  database: FlashcardDB = db,
): Promise<Card | null> {
  return database.transaction('rw', database.cards, database.reviewLogs, async () => {
    const existing = await database.cards.get(snapshot.cardId);
    if (!existing) {
      return null;
    }
    const restored = applyUndoSnapshot(existing, snapshot);
    const updated: Card = { ...restored, updatedAt: Date.now() };
    await database.cards.put(updated);
    await database.reviewLogs.delete(snapshot.reviewLogId);
    return updated;
  });
}

export interface BulkImportCardsInput {
  languageId: string;
  levelId: string;
  rows: ParsedWordRow[];
  wordsPerDayPack?: number;
  targetDayPackId?: string;
  nowMs?: number;
}

export interface BulkImportCardsResult {
  createdPacks: DayPack[];
  createdCards: Card[];
}

export async function bulkImportCards(
  input: BulkImportCardsInput,
  database: FlashcardDB = db,
): Promise<BulkImportCardsResult> {
  const nowMs = input.nowMs ?? Date.now();
  if (input.rows.length === 0) {
    return { createdPacks: [], createdCards: [] };
  }

  return database.transaction(
    'rw',
    database.dayPacks,
    database.cards,
    database.settings,
    async () => {
      const settings = await getSettings(database);
      const packSize = input.wordsPerDayPack ?? settings.wordsPerDayPack;
      const existingPacks = await database.dayPacks
        .where('levelId')
        .equals(input.levelId)
        .toArray();
      const existingCards = await database.cards
        .where('levelId')
        .equals(input.levelId)
        .toArray();

      const countsByPack: Record<string, number> = {};
      for (const card of existingCards) {
        countsByPack[card.dayPackId] = (countsByPack[card.dayPackId] ?? 0) + 1;
      }

      const plan = planDayPackAssignments({
        languageId: input.languageId,
        levelId: input.levelId,
        existingPacks,
        existingCardCountsByPackId: countsByPack,
        newWordCount: input.rows.length,
        wordsPerDayPack: packSize,
        targetDayPackId: input.targetDayPackId,
        nowMs,
      });

      if (plan.newPacksToCreate.length > 0) {
        await database.dayPacks.bulkAdd(plan.newPacksToCreate);
      }

      const createdCards: Card[] = input.rows.map((row, idx) => {
        const ts = nowMs + idx;
        return {
          id: generateId('card'),
          languageId: input.languageId,
          levelId: input.levelId,
          dayPackId: plan.assignedDayPackIds[idx]!,
          word: row.word,
          reading: row.reading,
          pos: row.pos,
          meaning: row.meaning,
          example: row.example,
          exampleTrans: row.exampleTrans,
          srs: createInitialSrsState(ts),
          createdAt: ts,
          updatedAt: ts,
        };
      });

      await database.cards.bulkAdd(createdCards);

      return {
        createdPacks: plan.newPacksToCreate,
        createdCards,
      };
    },
  );
}

export async function updateCard(
  cardId: string,
  patch: Partial<
    Pick<
      Card,
      | 'word'
      | 'reading'
      | 'pos'
      | 'meaning'
      | 'example'
      | 'exampleTrans'
      | 'dayPackId'
      | 'levelId'
      | 'bookmarked'
      | 'note'
    >
  >,
  database: FlashcardDB = db,
): Promise<Card | null> {
  const existing = await database.cards.get(cardId);
  if (!existing) {
    return null;
  }
  const updated: Card = {
    ...existing,
    ...patch,
    updatedAt: Date.now(),
  };
  await database.cards.put(updated);
  return updated;
}

export async function toggleCardBookmark(
  cardId: string,
  database: FlashcardDB = db,
): Promise<Card | undefined> {
  const existing = await database.cards.get(cardId);
  if (!existing) {
    return undefined;
  }
  const updated: Card = {
    ...existing,
    bookmarked: !existing.bookmarked,
    updatedAt: Date.now(),
  };
  await database.cards.put(updated);
  return updated;
}

export async function updateCardNote(
  cardId: string,
  note: string,
  database: FlashcardDB = db,
): Promise<Card | undefined> {
  const existing = await database.cards.get(cardId);
  if (!existing) {
    return undefined;
  }
  const trimmed = note.trim();
  const updated: Card = {
    ...existing,
    note: trimmed.length > 0 ? trimmed : undefined,
    updatedAt: Date.now(),
  };
  await database.cards.put(updated);
  return updated;
}

export async function deleteCard(
  cardId: string,
  database: FlashcardDB = db,
): Promise<void> {
  await database.transaction('rw', database.cards, database.reviewLogs, async () => {
    await database.cards.delete(cardId);
    await database.reviewLogs.where('cardId').equals(cardId).delete();
  });
}

export async function addCustomLanguageAndLevels(
  language: Language,
  levels: Level[],
  database: FlashcardDB = db,
): Promise<void> {
  await database.transaction('rw', database.languages, database.levels, async () => {
    await database.languages.put(language);
    if (levels.length > 0) {
      await database.levels.bulkPut(levels);
    }
  });
}

export async function updateLanguageVoice(
  languageId: string,
  preferredVoiceURI: string | undefined,
  database: FlashcardDB = db,
): Promise<void> {
  await database.transaction('rw', database.languages, database.settings, async () => {
    await database.languages.update(languageId, { preferredVoiceURI });
    const current = await getSettings(database);
    await database.settings.put({ ...current, updatedAt: Date.now(), id: 'default' });
  });
}

export async function getGrammarByLevel(
  levelId: string,
  database: FlashcardDB = db,
): Promise<GrammarPoint[]> {
  const points = await database.grammarPoints.where('levelId').equals(levelId).toArray();
  return points.sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);
}

export async function getGrammarByLanguage(
  languageId: string,
  database: FlashcardDB = db,
): Promise<GrammarPoint[]> {
  const points = await database.grammarPoints.where('languageId').equals(languageId).toArray();
  return points.sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);
}

export interface CommitGrammarReviewInput {
  grammarId: string;
  rating: RatingValue;
  nowMs?: number;
}

export async function commitGrammarReview(
  input: CommitGrammarReviewInput,
  database: FlashcardDB = db,
): Promise<GrammarPoint> {
  const nowMs = input.nowMs ?? Date.now();
  return database.transaction('rw', database.grammarPoints, async () => {
    const existing = await database.grammarPoints.get(input.grammarId);
    if (!existing) {
      throw new Error(`Grammar point not found: ${input.grammarId}`);
    }

    const { nextSrs } = reviewCardSrs(existing.srs, input.rating, nowMs);
    const status: GrammarStatus = isMasteredCard(nextSrs, input.rating)
      ? 'mastered'
      : 'learning';

    const updated: GrammarPoint = {
      ...existing,
      status,
      srs: nextSrs,
      updatedAt: nowMs,
    };

    await database.grammarPoints.put(updated);
    return updated;
  });
}

export async function setGrammarStatus(
  grammarId: string,
  status: GrammarStatus,
  database: FlashcardDB = db,
): Promise<GrammarPoint | null> {
  const existing = await database.grammarPoints.get(grammarId);
  if (!existing) {
    return null;
  }

  const updated: GrammarPoint = {
    ...existing,
    status,
    updatedAt: Date.now(),
  };
  await database.grammarPoints.put(updated);
  return updated;
}

export async function addGrammarPoint(
  point: Omit<GrammarPoint, 'id' | 'srs' | 'createdAt' | 'updatedAt'>,
  database: FlashcardDB = db,
): Promise<GrammarPoint> {
  const nowMs = Date.now();
  const created: GrammarPoint = {
    ...point,
    id: generateId('gram'),
    srs: createInitialSrsState(nowMs),
    createdAt: nowMs,
    updatedAt: nowMs,
  };
  await database.grammarPoints.add(created);
  return created;
}

export async function deleteGrammarPoint(
  grammarId: string,
  database: FlashcardDB = db,
): Promise<void> {
  await database.grammarPoints.delete(grammarId);
}

export async function exportFullBackup(
  database: FlashcardDB = db,
  nowMs: number = Date.now(),
): Promise<BackupPayload> {
  const [languages, levels, dayPacks, cards, reviewLogs, grammarPoints, settings] =
    await Promise.all([
      database.languages.orderBy('order').toArray(),
      database.levels.toArray(),
      database.dayPacks.toArray(),
      database.cards.toArray(),
      database.reviewLogs.toArray(),
      database.grammarPoints.toArray(),
      getSettings(database),
    ]);

  const updatedSettings: UserSettings = { ...settings, lastBackupAt: nowMs };
  await database.settings.put(updatedSettings);

  return createBackupPayload(
    {
      languages,
      levels,
      dayPacks,
      cards,
      reviewLogs,
      settings: updatedSettings,
      grammarPoints,
    },
    nowMs,
  );
}

export async function restoreBackup(
  payload: BackupPayload,
  mode: 'replace' | 'merge',
  database: FlashcardDB = db,
): Promise<void> {
  const { languages, levels, dayPacks, cards, reviewLogs, settings, grammarPoints } =
    payload.data;

  await database.transaction(
    'rw',
    [
      database.languages,
      database.levels,
      database.dayPacks,
      database.cards,
      database.reviewLogs,
      database.grammarPoints,
      database.settings,
    ],
    async () => {
      if (mode === 'replace') {
        await Promise.all([
          database.languages.clear(),
          database.levels.clear(),
          database.dayPacks.clear(),
          database.cards.clear(),
          database.reviewLogs.clear(),
          database.grammarPoints.clear(),
          database.settings.clear(),
        ]);
      }

      if (languages.length > 0) await database.languages.bulkPut(languages);
      if (levels.length > 0) await database.levels.bulkPut(levels);
      if (dayPacks.length > 0) await database.dayPacks.bulkPut(dayPacks);
      if (cards.length > 0) await database.cards.bulkPut(cards);
      if (reviewLogs.length > 0) await database.reviewLogs.bulkPut(reviewLogs);
      if (Array.isArray(grammarPoints) && grammarPoints.length > 0) {
        await database.grammarPoints.bulkPut(grammarPoints);
      }
      await database.settings.put({ ...DEFAULT_USER_SETTINGS, ...settings, id: 'default' });
    },
  );
}
