import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { parseAndValidateBackupJson, serializeBackupJson } from '@/domain/io';
import { createFlashcardDb, type FlashcardDB } from '@/storage/db';
import {
  bulkImportCards,
  commitReview,
  exportFullBackup,
  getCardsByDayPack,
  getCardsByLevel,
  getDayPacksByLevel,
  getLanguages,
  getLatestRatingsByLevel,
  getLevelsByLanguage,
  restoreBackup,
  undoReview,
} from '@/storage/repositories';
import { buildStarterDataset, seedDatabaseIfEmpty } from '@/storage/seed';

let testDb: FlashcardDB;
let counter = 0;

beforeEach(() => {
  counter += 1;
  testDb = createFlashcardDb(`flashcard-test-${Date.now()}-${counter}`);
});

afterEach(async () => {
  await testDb.delete();
});

describe('storage/seed & repositories (IndexedDB)', () => {
  it('builds valid starter dataset covering JP (N5-N1), EN (A1-C1), KR (TOPIK 1-6), ZH (HSK 1-7–9) with 10 words per DayPack', () => {
    const dataset = buildStarterDataset(1_700_000_000_000);

    expect(dataset.languages.map((l) => l.code)).toEqual(['JP', 'EN', 'KR', 'ZH']);
    expect(dataset.levels).toHaveLength(23);
    expect(dataset.dayPacks).toHaveLength(29);
    expect(dataset.cards).toHaveLength(290);

    const cardIds = new Set(dataset.cards.map((c) => c.id));
    expect(cardIds.size).toBe(290);

    // Every level must have at least 1 DayPack and every DayPack must contain exactly 10 cards
    for (const level of dataset.levels) {
      const packs = dataset.dayPacks.filter((p) => p.levelId === level.id);
      expect(packs.length).toBeGreaterThanOrEqual(1);
    }

    for (const pack of dataset.dayPacks) {
      const packCards = dataset.cards.filter((c) => c.dayPackId === pack.id);
      expect(packCards).toHaveLength(10);
      for (const card of packCards) {
        expect(card.word.trim().length).toBeGreaterThan(0);
        expect(card.reading.trim().length).toBeGreaterThan(0);
        expect(card.meaning.trim().length).toBeGreaterThan(0);
        if (card.languageId === 'jp' || card.languageId === 'kr' || card.languageId === 'zh') {
          expect(card.meaning).toMatch(/[A-Za-z]/);
        }
        expect(card.example.trim().length).toBeGreaterThan(0);
        expect(card.exampleTrans.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('seeds IndexedDB idempotently even under concurrent and repeated calls', async () => {
    const [first, second] = await Promise.all([
      seedDatabaseIfEmpty(testDb),
      seedDatabaseIfEmpty(testDb),
    ]);
    expect(first).toBe(true);
    expect(second).toBe(true);

    const third = await seedDatabaseIfEmpty(testDb);
    expect(third).toBe(false);

    const languages = await getLanguages(testDb);
    expect(languages).toHaveLength(4);
    expect(await testDb.levels.count()).toBe(23);
    expect(await testDb.dayPacks.count()).toBe(29);
    expect(await testDb.cards.count()).toBe(290);

    const krLevels = await getLevelsByLanguage('kr', testDb);
    expect(krLevels.map((l) => l.code)).toEqual(['Lv.1', 'Lv.2', 'Lv.3', 'Lv.4', 'Lv.5', 'Lv.6']);

    const zhLevels = await getLevelsByLanguage('zh', testDb);
    expect(zhLevels.map((l) => l.code)).toEqual([
      'HSK 1',
      'HSK 2',
      'HSK 3',
      'HSK 4',
      'HSK 5',
      'HSK 6',
      'HSK 7–9',
    ]);
  });

  it('commits review and restores exact previous state on Undo', async () => {
    await seedDatabaseIfEmpty(testDb);
    const n5Cards = await getCardsByLevel('jp-n5', testDb);
    const target = n5Cards[0]!;
    const beforeSrs = { ...target.srs };

    const { updatedCard, undoSnapshot } = await commitReview(
      { cardId: target.id, rating: 3, mode: 'flip', nowMs: 1_700_000_100_000 },
      testDb,
    );
    expect(updatedCard.srs.reps).toBe(1);
    expect(await testDb.reviewLogs.count()).toBe(1);

    const latestRatings = await getLatestRatingsByLevel('jp-n5', testDb);
    expect(latestRatings[target.id]).toBe(3);

    const restored = await undoReview(undoSnapshot, testDb);
    expect(restored?.srs).toEqual(beforeSrs);
    expect(await testDb.reviewLogs.count()).toBe(0);
  });

  it('auto-splits 25 bulk imported words into 10 / 10 / 5 new DayPacks without touching existing full packs', async () => {
    await seedDatabaseIfEmpty(testDb);
    // jp-n3 starts with 1 full DayPack (10 cards)
    const rows = Array.from({ length: 25 }, (_, i) => ({
      word: `単語${i + 1}`,
      reading: `たんご${i + 1}`,
      pos: 'n.',
      meaning: `คำศัพท์ ${i + 1}`,
      example: '',
      exampleTrans: '',
    }));

    const result = await bulkImportCards(
      {
        languageId: 'jp',
        levelId: 'jp-n3',
        rows,
        wordsPerDayPack: 10,
      },
      testDb,
    );

    expect(result.createdPacks.map((p) => p.dayNumber)).toEqual([2, 3, 4]);
    expect(result.createdCards).toHaveLength(25);

    const packs = await getDayPacksByLevel('jp-n3', testDb);
    expect(packs).toHaveLength(4);
    expect(await getCardsByDayPack('jp-n3-day-1', testDb)).toHaveLength(10);
    expect(await getCardsByDayPack('jp-n3-day-2', testDb)).toHaveLength(10);
    expect(await getCardsByDayPack('jp-n3-day-3', testDb)).toHaveLength(10);
    expect(await getCardsByDayPack('jp-n3-day-4', testDb)).toHaveLength(5);
  });

  it('round-trips full database through JSON export, wipe, and replace restore', async () => {
    await seedDatabaseIfEmpty(testDb);
    const n5Cards = await getCardsByLevel('jp-n5', testDb);
    await commitReview(
      { cardId: n5Cards[0]!.id, rating: 4, mode: 'type', nowMs: 1_700_000_200_000 },
      testDb,
    );

    const backup = await exportFullBackup(testDb, 1_700_000_300_000);
    const serialized = serializeBackupJson(backup);
    const validated = parseAndValidateBackupJson(serialized);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;

    // Wipe database completely and restore
    await Promise.all([
      testDb.languages.clear(),
      testDb.levels.clear(),
      testDb.dayPacks.clear(),
      testDb.cards.clear(),
      testDb.reviewLogs.clear(),
      testDb.settings.clear(),
    ]);
    expect(await testDb.cards.count()).toBe(0);

    await restoreBackup(validated.payload, 'replace', testDb);

    expect(await testDb.languages.count()).toBe(4);
    expect(await testDb.levels.count()).toBe(23);
    expect(await testDb.dayPacks.count()).toBe(29);
    expect(await testDb.cards.count()).toBe(290);
    expect(await testDb.reviewLogs.count()).toBe(1);
    const restoredCard = await testDb.cards.get(n5Cards[0]!.id);
    expect(restoredCard?.srs.reps).toBe(1);
    expect(restoredCard?.srs.state).toBe('Review');
  });
});
