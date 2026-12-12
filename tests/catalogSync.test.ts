import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  backfillStarterEnglishMeanings,
  mergeCatalogPackIntoLevel,
  syncAllCatalogPacks,
  type CatalogLevelPack,
  type CatalogManifest,
} from '@/storage/catalogSync';
import { createFlashcardDb, type FlashcardDB } from '@/storage/db';
import {
  bulkImportCards,
  commitReview,
  getCardsByLevel,
  getDayPacksByLevel,
} from '@/storage/repositories';
import { seedDatabaseIfEmpty } from '@/storage/seed';

let testDb: FlashcardDB;
let seq = 0;

beforeEach(() => {
  seq += 1;
  testDb = createFlashcardDb(`flashcard-catalog-test-${Date.now()}-${seq}`);
});

afterEach(async () => {
  await testDb.delete();
});

describe('storage/catalogSync', () => {
  it('merges new syllabus words non-destructively while preserving starter cards, FSRS progress, and custom words', async () => {
    await seedDatabaseIfEmpty(testDb);

    // 1. User reviews a starter card ('水') and adds a custom word ('桜')
    const initialN5 = await getCardsByLevel('jp-n5', testDb);
    const mizu = initialN5.find((c) => c.word === '水')!;
    await commitReview({ cardId: mizu.id, rating: 4, mode: 'flip', nowMs: 1_700_000_000_000 }, testDb);
    await bulkImportCards(
      {
        languageId: 'jp',
        levelId: 'jp-n5',
        rows: [
          {
            word: '桜',
            reading: 'さくら (sakura)',
            pos: 'n.',
            meaning: 'ดอกซากุระ',
            example: '',
            exampleTrans: '',
          },
        ],
      },
      testDb,
    );

    // 2. Merge catalog pack containing duplicates ('水', '桜') + 12 new words
    const pack: CatalogLevelPack = {
      levelId: 'jp-n5',
      languageId: 'jp',
      count: 14,
      entries: [
        ['水', 'みず (mizu)', 'n.', 'water (EN duplicate)', '', ''],
        ['桜', 'さくら (sakura)', 'n.', 'cherry blossom (duplicate)', '', ''],
        ...Array.from({ length: 12 }, (_, i) => [
          `語彙${i + 1}`,
          `ごい${i + 1}`,
          'n.',
          `vocab ${i + 1}`,
          '',
          '',
        ] as const),
      ],
    };

    const firstMerge = await mergeCatalogPackIntoLevel(pack, 2, testDb);
    expect(firstMerge.skipped).toBe(false);
    expect(firstMerge.addedCards).toBe(12);

    // 3. Re-running with same catalogVersion skips completely (idempotent)
    const secondMerge = await mergeCatalogPackIntoLevel(pack, 2, testDb);
    expect(secondMerge.skipped).toBe(true);
    expect(secondMerge.addedCards).toBe(0);

    // 4. Verify starter Thai meaning + FSRS state + custom word are untouched
    const afterN5 = await getCardsByLevel('jp-n5', testDb);
    expect(afterN5).toHaveLength(20 + 1 + 12);

    const mizuAfter = afterN5.find((c) => c.id === mizu.id)!;
    expect(mizuAfter.meaning).toBe('น้ำ · water');
    expect(mizuAfter.srs.state).toBe('Review');
    expect(mizuAfter.srs.reps).toBe(1);

    const sakuraMatches = afterN5.filter((c) => c.word === '桜');
    expect(sakuraMatches).toHaveLength(1);
    expect(sakuraMatches[0]?.meaning).toBe('ดอกซากุระ');

    // Day packs should have expanded cleanly without overlap
    const packs = await getDayPacksByLevel('jp-n5', testDb);
    expect(packs.length).toBeGreaterThanOrEqual(4);
  });

  it('syncAllCatalogPacks prioritizes active level first and handles offline failures cleanly', async () => {
    await seedDatabaseIfEmpty(testDb);

    const manifest: CatalogManifest = {
      catalogVersion: 2,
      generatedAt: '2026-12-10T00:00:00.000Z',
      totalWords: 4,
      levels: {
        'jp-n5': { languageId: 'jp', count: 2, file: 'packs/jp-n5.json' },
        'en-a1': { languageId: 'en', count: 2, file: 'packs/en-a1.json' },
      },
    };

    const payloads: Record<string, unknown> = {
      '/Flash-Card/packs/manifest.json': manifest,
      '/Flash-Card/packs/jp-n5.json': {
        levelId: 'jp-n5',
        languageId: 'jp',
        count: 2,
        entries: [
          ['海', 'うみ (umi)', 'n.', 'sea', '', ''],
          ['山', 'やま (yama)', 'n.', 'mountain', '', ''],
        ],
      },
      '/Flash-Card/packs/en-a1.json': {
        levelId: 'en-a1',
        languageId: 'en',
        count: 2,
        entries: [
          ['river', '/ˈrɪv.ər/', 'n.', 'a natural flow of water', '', ''],
          ['mountain', '/ˈmaʊn.tən/', 'n.', 'a very high hill', '', ''],
        ],
      },
    };

    const syncedOrder: string[] = [];
    const mockFetch = (async (input: string | URL | Request) => {
      const url = typeof input === 'string' ? input : input.toString();
      const body = payloads[url];
      if (!body) {
        return new Response('Not found', { status: 404 });
      }
      return new Response(JSON.stringify(body), { status: 200 });
    }) as typeof fetch;

    const progress = await syncAllCatalogPacks({
      priorityLevelId: 'en-a1',
      baseUrl: '/Flash-Card/',
      fetcher: mockFetch,
      database: testDb,
      onLevelSynced: (levelId) => syncedOrder.push(levelId),
    });

    expect(progress.status).toBe('done');
    expect(progress.addedCards).toBe(4);
    expect(syncedOrder).toEqual(['en-a1', 'jp-n5']);

    // Offline graceful fallback
    const offline = await syncAllCatalogPacks({
      baseUrl: '/Flash-Card/',
      fetcher: (async () => {
        throw new Error('Network offline');
      }) as typeof fetch,
      database: testDb,
    });
    expect(offline.status).toBe('offline');
  });

  it('backfills English glosses onto legacy Thai-only JP/KR starter cards without altering SRS progress', async () => {
    await seedDatabaseIfEmpty(testDb);
    const legacy = (await testDb.cards.get('jp-n5-day-1-01'))!;
    await testDb.cards.put({
      ...legacy,
      meaning: 'น้ำ',
      srs: { ...legacy.srs, state: 'Review', reps: 5, stability: 12 },
    });

    const updated = await backfillStarterEnglishMeanings(testDb);
    expect(updated).toBe(1);

    const after = (await testDb.cards.get('jp-n5-day-1-01'))!;
    expect(after.meaning).toBe('น้ำ · water');
    expect(after.srs.state).toBe('Review');
    expect(after.srs.reps).toBe(5);
    expect(after.srs.stability).toBe(12);
  });

  it('ignores duplicate word entries within the same catalog pack without throwing', async () => {
    await seedDatabaseIfEmpty(testDb);
    const pack: CatalogLevelPack = {
      levelId: 'jp-n5',
      languageId: 'jp',
      count: 2,
      entries: [
        ['花火', 'はなび', 'n.', 'fireworks', '', ''],
        ['花火', 'はなび (hanabi)', 'n.', 'fireworks duplicate', '', ''],
      ],
    };

    const result = await mergeCatalogPackIntoLevel(pack, 2, testDb);
    expect(result.addedCards).toBe(1);
    const matches = (await getCardsByLevel('jp-n5', testDb)).filter((c) => c.word === '花火');
    expect(matches).toHaveLength(1);
  });
});
