import { planDayPackAssignments } from '@/domain/dayPack';
import { createInitialSrsState } from '@/domain/srs';
import type { Card } from '@/domain/types';
import { db, type FlashcardDB } from './db';
import { getSettings } from './repositories';
import { buildStarterDataset } from './seed';

export type CatalogEntryTuple = readonly [
  word: string,
  reading: string,
  pos: string,
  meaning: string,
  example: string,
  exampleTrans: string,
];

export interface CatalogLevelPack {
  levelId: string;
  languageId: string;
  count: number;
  entries: readonly CatalogEntryTuple[];
}

export interface CatalogManifestLevel {
  languageId: string;
  count: number;
  file: string;
}

export interface CatalogManifest {
  catalogVersion: number;
  generatedAt: string;
  totalWords: number;
  levels: Record<string, CatalogManifestLevel>;
}

export interface CatalogSyncProgress {
  status: 'idle' | 'syncing' | 'done' | 'offline';
  completedLevels: number;
  totalLevels: number;
  addedCards: number;
  currentLevelId?: string;
}

export interface MergeCatalogLevelResult {
  addedCards: number;
  createdPacks: number;
  skipped: boolean;
}

function normalizeWordKey(word: string): string {
  return word.replace(/\u3000/g, ' ').trim().toLowerCase();
}

export async function mergeCatalogPackIntoLevel(
  pack: CatalogLevelPack,
  catalogVersion: number,
  database: FlashcardDB = db,
  nowMs: number = Date.now(),
): Promise<MergeCatalogLevelResult> {
  return database.transaction(
    'rw',
    [database.dayPacks, database.cards, database.settings],
    async () => {
      const settings = await getSettings(database);
      const syncedMap = settings.syncedCatalogLevels ?? {};
      if ((syncedMap[pack.levelId] ?? 0) >= catalogVersion) {
        return { addedCards: 0, createdPacks: 0, skipped: true };
      }

      const [existingPacks, existingCards] = await Promise.all([
        database.dayPacks.where('levelId').equals(pack.levelId).toArray(),
        database.cards.where('levelId').equals(pack.levelId).toArray(),
      ]);

      const existingWordKeys = new Set<string>();
      const countsByPack: Record<string, number> = {};
      let maxCreatedAt = nowMs;

      for (const card of existingCards) {
        existingWordKeys.add(normalizeWordKey(card.word));
        countsByPack[card.dayPackId] = (countsByPack[card.dayPackId] ?? 0) + 1;
        if (card.createdAt > maxCreatedAt) {
          maxCreatedAt = card.createdAt;
        }
      }

      const toInsert: CatalogEntryTuple[] = [];
      for (const entry of pack.entries) {
        const key = normalizeWordKey(entry[0]);
        if (!key || !entry[3] || existingWordKeys.has(key)) {
          continue;
        }
        existingWordKeys.add(key);
        toInsert.push(entry);
      }

      let createdPacks = 0;
      if (toInsert.length > 0) {
        const baseTs = maxCreatedAt + 1;
        const plan = planDayPackAssignments({
          languageId: pack.languageId,
          levelId: pack.levelId,
          existingPacks,
          existingCardCountsByPackId: countsByPack,
          newWordCount: toInsert.length,
          wordsPerDayPack: settings.wordsPerDayPack,
          nowMs: baseTs,
        });

        if (plan.newPacksToCreate.length > 0) {
          await database.dayPacks.bulkPut(plan.newPacksToCreate);
          createdPacks = plan.newPacksToCreate.length;
        }

        const newCards: Card[] = toInsert.map((entry, idx) => {
          const ts = baseTs + idx;
          return {
            id: `${pack.levelId}-cat-v${catalogVersion}-${String(idx + 1).padStart(4, '0')}`,
            languageId: pack.languageId,
            levelId: pack.levelId,
            dayPackId: plan.assignedDayPackIds[idx]!,
            word: entry[0],
            reading: entry[1],
            pos: entry[2],
            meaning: entry[3],
            example: entry[4],
            exampleTrans: entry[5],
            srs: createInitialSrsState(ts),
            createdAt: ts,
            updatedAt: ts,
          };
        });

        await database.cards.bulkPut(newCards);
      }

      await database.settings.put({
        ...settings,
        id: 'default',
        syncedCatalogLevels: {
          ...syncedMap,
          [pack.levelId]: catalogVersion,
        },
      });

      return {
        addedCards: toInsert.length,
        createdPacks,
        skipped: false,
      };
    },
  );
}

export interface SyncAllCatalogPacksOptions {
  priorityLevelId?: string;
  baseUrl?: string;
  fetcher?: typeof fetch;
  database?: FlashcardDB;
  force?: boolean;
  onLevelSynced?: (levelId: string, progress: CatalogSyncProgress) => void;
  onProgress?: (progress: CatalogSyncProgress) => void;
}

function resolvePackUrl(baseUrl: string, relativePath: string): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const normalizedRel = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  return `${normalizedBase}${normalizedRel}`;
}

function yieldToMainThread(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

let inFlightSync: Promise<CatalogSyncProgress> | null = null;

/**
 * Non-destructively updates existing JP/KR starter cards in IndexedDB to include
 * bilingual Thai + English meanings (e.g. "น้ำ · water") without modifying FSRS state.
 */
export async function backfillStarterEnglishMeanings(
  database: FlashcardDB = db,
): Promise<number> {
  const starter = buildStarterDataset(0);
  const targetCards = starter.cards.filter(
    (card) => card.languageId === 'jp' || card.languageId === 'kr',
  );
  let updatedCount = 0;

  await database.transaction('rw', database.cards, async () => {
    for (const template of targetCards) {
      const existing = await database.cards.get(template.id);
      if (!existing) continue;
      // Only enrich legacy Thai-only starter meanings that lack Latin/English text
      if (!/[A-Za-z]/.test(existing.meaning) && existing.meaning !== template.meaning) {
        await database.cards.put({
          ...existing,
          meaning: template.meaning,
        });
        updatedCount += 1;
      }
    }
  });

  return updatedCount;
}

export function syncAllCatalogPacks(
  options: SyncAllCatalogPacksOptions = {},
): Promise<CatalogSyncProgress> {
  const database = options.database ?? db;
  // Avoid overlapping sync loops against the singleton app database
  if (database === db && inFlightSync && !options.force) {
    return inFlightSync;
  }

  const run = (async (): Promise<CatalogSyncProgress> => {
    await backfillStarterEnglishMeanings(database);
    const baseUrl = options.baseUrl ?? import.meta.env.BASE_URL ?? '/';
    const fetcher = options.fetcher ?? fetch;

    let manifest: CatalogManifest;
    try {
      const manifestRes = await fetcher(resolvePackUrl(baseUrl, 'packs/manifest.json'));
      if (!manifestRes.ok) {
        const offlineState: CatalogSyncProgress = {
          status: 'offline',
          completedLevels: 0,
          totalLevels: 0,
          addedCards: 0,
        };
        options.onProgress?.(offlineState);
        return offlineState;
      }
      manifest = (await manifestRes.json()) as CatalogManifest;
    } catch {
      const offlineState: CatalogSyncProgress = {
        status: 'offline',
        completedLevels: 0,
        totalLevels: 0,
        addedCards: 0,
      };
      options.onProgress?.(offlineState);
      return offlineState;
    }

    const settings = await getSettings(database);
    const syncedMap = options.force ? {} : (settings.syncedCatalogLevels ?? {});
    const allLevelIds = Object.keys(manifest.levels);

    const pendingLevelIds = allLevelIds.filter(
      (levelId) => (syncedMap[levelId] ?? 0) < manifest.catalogVersion,
    );

    if (pendingLevelIds.length === 0) {
      const doneState: CatalogSyncProgress = {
        status: 'done',
        completedLevels: allLevelIds.length,
        totalLevels: allLevelIds.length,
        addedCards: 0,
      };
      options.onProgress?.(doneState);
      return doneState;
    }

    // Prioritize the currently active level first so it populates immediately
    if (options.priorityLevelId) {
      const idx = pendingLevelIds.indexOf(options.priorityLevelId);
      if (idx > 0) {
        pendingLevelIds.splice(idx, 1);
        pendingLevelIds.unshift(options.priorityLevelId);
      }
    }

    let completedLevels = allLevelIds.length - pendingLevelIds.length;
    let totalAddedCards = 0;

    options.onProgress?.({
      status: 'syncing',
      completedLevels,
      totalLevels: allLevelIds.length,
      addedCards: totalAddedCards,
      currentLevelId: pendingLevelIds[0],
    });

    for (const levelId of pendingLevelIds) {
      const levelMeta = manifest.levels[levelId];
      if (!levelMeta) continue;

      try {
        const packRes = await fetcher(resolvePackUrl(baseUrl, levelMeta.file));
        if (!packRes.ok) continue;
        const pack = (await packRes.json()) as CatalogLevelPack;

        if (options.force) {
          const cur = await getSettings(database);
          const nextMap = { ...(cur.syncedCatalogLevels ?? {}) };
          delete nextMap[levelId];
          await database.settings.put({ ...cur, id: 'default', syncedCatalogLevels: nextMap });
        }

        const merged = await mergeCatalogPackIntoLevel(
          pack,
          manifest.catalogVersion,
          database,
        );
        totalAddedCards += merged.addedCards;
        completedLevels += 1;

        const progress: CatalogSyncProgress = {
          status: completedLevels >= allLevelIds.length ? 'done' : 'syncing',
          completedLevels,
          totalLevels: allLevelIds.length,
          addedCards: totalAddedCards,
          currentLevelId: levelId,
        };
        options.onLevelSynced?.(levelId, progress);
        options.onProgress?.(progress);
      } catch {
        // Keep syncing remaining levels or retry on next boot when online
      }

      await yieldToMainThread();
    }

    const finalState: CatalogSyncProgress = {
      status: 'done',
      completedLevels,
      totalLevels: allLevelIds.length,
      addedCards: totalAddedCards,
    };
    options.onProgress?.(finalState);
    return finalState;
  })().finally(() => {
    if (database === db) {
      inFlightSync = null;
    }
  });

  if (database === db) {
    inFlightSync = run;
  }
  return run;
}
