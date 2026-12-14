import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  buildCloudSyncPayload,
  mergeCloudSyncPayload,
} from '@/storage/cloudSync';
import { createFlashcardDb, type FlashcardDB } from '@/storage/db';
import {
  commitReview,
  getAllReviewLogs,
  getSettings,
  toggleCardBookmark,
  updateCardNote,
  updateSettings,
} from '@/storage/repositories';
import { seedDatabaseIfEmpty } from '@/storage/seed';

let dbA: FlashcardDB;
let dbB: FlashcardDB;
let seq = 0;

beforeEach(() => {
  seq += 1;
  dbA = createFlashcardDb(`flashcard-sync-a-${Date.now()}-${seq}`);
  dbB = createFlashcardDb(`flashcard-sync-b-${Date.now()}-${seq}`);
});

afterEach(async () => {
  await Promise.all([dbA.delete(), dbB.delete()]);
});

describe('storage/cloudSync', () => {
  it('extracts delta-only user progress and merges across devices without losing reviews or local catalog watermarks', async () => {
    await Promise.all([seedDatabaseIfEmpty(dbA), seedDatabaseIfEmpty(dbB)]);

    // Device A reviews a card, bookmarks it, adds a note, and changes theme
    await commitReview(
      { cardId: 'jp-n5-day-1-01', rating: 3, mode: 'flip', nowMs: 1_700_000_000_000 },
      dbA,
    );
    await toggleCardBookmark('jp-n5-day-1-01', dbA);
    await updateCardNote('jp-n5-day-1-01', 'จำว่าน้ำเย็น', dbA);
    await updateSettings({ theme: 'mono-dark', updatedAt: 1_700_000_008_000 }, dbA);

    // Device B has its own local catalog watermark (untouched settings) and a different review log
    await dbB.settings.update('default', { syncedCatalogLevels: { 'jp-n5': 5 } });
    await commitReview(
      { cardId: 'jp-n5-day-1-02', rating: 4, mode: 'listen', nowMs: 1_700_000_005_000 },
      dbB,
    );

    const payloadA = await buildCloudSyncPayload(dbA, 1_700_000_010_000);
    // Delta should include only the 1 touched card, not all untouched starter cards
    expect(payloadA.cards).toHaveLength(1);
    expect(payloadA.cards[0]?.id).toBe('jp-n5-day-1-01');
    expect(payloadA.reviewLogs).toHaveLength(1);

    await mergeCloudSyncPayload(payloadA, dbB);

    const mergedCard = (await dbB.cards.get('jp-n5-day-1-01'))!;
    expect(mergedCard.bookmarked).toBe(true);
    expect(mergedCard.note).toBe('จำว่าน้ำเย็น');
    expect(mergedCard.srs.reps).toBe(1);

    // Both devices' review logs are preserved (union)
    const logsB = await getAllReviewLogs(dbB);
    expect(logsB).toHaveLength(2);

    // Settings synced while preserving Device B's local catalog watermark
    const settingsB = await getSettings(dbB);
    expect(settingsB.theme).toBe('mono-dark');
    expect(settingsB.syncedCatalogLevels).toEqual({ 'jp-n5': 5 });
  });

  it('does not revert newer local theme/settings when merging an older cloud payload', async () => {
    await Promise.all([seedDatabaseIfEmpty(dbA), seedDatabaseIfEmpty(dbB)]);

    // Older cloud state has mono-dark
    await updateSettings({ theme: 'mono-dark', updatedAt: 1_700_000_000_000 }, dbA);
    const staleCloudPayload = await buildCloudSyncPayload(dbA, 1_700_000_000_000);

    // User switches locally to kanso-light (newer timestamp)
    await updateSettings({ theme: 'kanso-light', updatedAt: 1_700_000_005_000 }, dbB);

    // Merging older cloud snapshot before push must keep local kanso-light
    await mergeCloudSyncPayload(staleCloudPayload, dbB);
    const settingsAfter = await getSettings(dbB);
    expect(settingsAfter.theme).toBe('kanso-light');
    expect(settingsAfter.updatedAt).toBe(1_700_000_005_000);
  });
});
