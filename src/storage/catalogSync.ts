import { planDayPackAssignments } from '@/domain/dayPack';
import { createInitialSrsState } from '@/domain/srs';
import type { Card, GrammarCloze, GrammarExample, GrammarPoint } from '@/domain/types';
import { db, type FlashcardDB } from './db';
import { getSettings } from './repositories';
import { buildStarterDataset, ensureStarterLanguagesAndLevels } from './seed';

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

      const existingCardByKey = new Map<string, Card>();
      const countsByPack: Record<string, number> = {};
      let maxCreatedAt = nowMs;

      for (const card of existingCards) {
        existingCardByKey.set(normalizeWordKey(card.word), card);
        countsByPack[card.dayPackId] = (countsByPack[card.dayPackId] ?? 0) + 1;
        if (card.createdAt > maxCreatedAt) {
          maxCreatedAt = card.createdAt;
        }
      }

      const toInsert: CatalogEntryTuple[] = [];
      const toBackfillReading: Card[] = [];
      for (const entry of pack.entries) {
        const key = normalizeWordKey(entry[0]);
        if (!key || !entry[3]) {
          continue;
        }
        const existing = existingCardByKey.get(key);
        if (existing) {
          if (existing.id && !existing.reading.trim() && entry[1].trim()) {
            toBackfillReading.push({
              ...existing,
              reading: entry[1],
              updatedAt: nowMs,
            });
          }
          continue;
        }
        existingCardByKey.set(key, { id: '' } as Card);
        toInsert.push(entry);
      }

      if (toBackfillReading.length > 0) {
        await database.cards.bulkPut(toBackfillReading);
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
 * Non-destructively updates existing JP/KR/ZH starter cards in IndexedDB to include
 * bilingual Thai + English meanings (e.g. "น้ำ · water") without modifying FSRS state.
 */
export async function backfillStarterEnglishMeanings(
  database: FlashcardDB = db,
): Promise<number> {
  const starter = buildStarterDataset(0);
  const targetCards = starter.cards.filter(
    (card) => card.languageId === 'jp' || card.languageId === 'kr' || card.languageId === 'zh',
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
    await ensureStarterLanguagesAndLevels(database);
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

export interface GrammarPackEntry {
  id: string;
  pattern: string;
  reading?: string;
  formula: string;
  meaning: string;
  explanation: string;
  examples: GrammarExample[];
  cloze?: GrammarCloze;
}

export interface GrammarLevelPack {
  levelId: string;
  languageId: string;
  count: number;
  entries: readonly GrammarPackEntry[];
}

export interface GrammarManifestLevel {
  languageId: string;
  count: number;
  file: string;
}

export interface GrammarManifest {
  grammarVersion: number;
  generatedAt: string;
  totalPoints: number;
  levels: Record<string, GrammarManifestLevel>;
}

export interface GrammarSyncProgress {
  status: 'idle' | 'syncing' | 'done' | 'offline';
  completedLevels: number;
  totalLevels: number;
  addedPoints: number;
  currentLevelId?: string;
}

export interface MergeGrammarLevelResult {
  addedPoints: number;
  updatedPoints: number;
  skipped: boolean;
}

export interface SyncAllGrammarPacksOptions {
  priorityLevelId?: string;
  baseUrl?: string;
  fetcher?: typeof fetch;
  database?: FlashcardDB;
  force?: boolean;
  onLevelSynced?: (levelId: string, progress: GrammarSyncProgress) => void;
  onProgress?: (progress: GrammarSyncProgress) => void;
}

export async function mergeGrammarPackIntoLevel(
  pack: GrammarLevelPack,
  grammarVersion: number,
  database: FlashcardDB = db,
  nowMs: number = Date.now(),
): Promise<MergeGrammarLevelResult> {
  return database.transaction(
    'rw',
    [database.grammarPoints, database.settings],
    async () => {
      const settings = await getSettings(database);
      const syncedMap = settings.syncedGrammarLevels ?? {};
      if ((syncedMap[pack.levelId] ?? 0) >= grammarVersion) {
        return { addedPoints: 0, updatedPoints: 0, skipped: true };
      }

      const existingPoints = await database.grammarPoints
        .where('levelId')
        .equals(pack.levelId)
        .toArray();

      const existingById = new Map<string, GrammarPoint>();
      const existingByPattern = new Map<string, GrammarPoint>();
      let maxCreatedAt = nowMs;

      for (const point of existingPoints) {
        existingById.set(point.id, point);
        existingByPattern.set(normalizeWordKey(point.pattern), point);
        if (point.createdAt > maxCreatedAt) {
          maxCreatedAt = point.createdAt;
        }
      }

      const seenPatternKeys = new Set<string>();
      const seenIds = new Set<string>();
      const toPut: GrammarPoint[] = [];
      let addedPoints = 0;
      let updatedPoints = 0;
      const baseTs = maxCreatedAt + 1;

      pack.entries.forEach((entry, idx) => {
        const patternKey = normalizeWordKey(entry.pattern);
        if (!entry.id || !patternKey || !entry.meaning) {
          return;
        }
        if (seenIds.has(entry.id) || seenPatternKeys.has(patternKey)) {
          return;
        }
        seenIds.add(entry.id);
        seenPatternKeys.add(patternKey);

        const matched = existingById.get(entry.id) ?? existingByPattern.get(patternKey);
        if (matched) {
          toPut.push({
            ...matched,
            pattern: entry.pattern,
            reading: entry.reading,
            formula: entry.formula,
            meaning: entry.meaning,
            explanation: entry.explanation,
            examples: entry.examples,
            cloze: entry.cloze,
            order: idx + 1,
            updatedAt: nowMs,
          });
          updatedPoints += 1;
          return;
        }

        const ts = baseTs + idx;
        toPut.push({
          id: entry.id,
          languageId: pack.languageId,
          levelId: pack.levelId,
          pattern: entry.pattern,
          reading: entry.reading,
          formula: entry.formula,
          meaning: entry.meaning,
          explanation: entry.explanation,
          examples: entry.examples,
          cloze: entry.cloze,
          status: 'new',
          srs: createInitialSrsState(ts),
          order: idx + 1,
          createdAt: ts,
          updatedAt: ts,
        });
        addedPoints += 1;
      });

      if (toPut.length > 0) {
        await database.grammarPoints.bulkPut(toPut);
      }

      await database.settings.put({
        ...settings,
        id: 'default',
        syncedGrammarLevels: {
          ...syncedMap,
          [pack.levelId]: grammarVersion,
        },
      });

      return {
        addedPoints,
        updatedPoints,
        skipped: false,
      };
    },
  );
}

let inFlightGrammarSync: Promise<GrammarSyncProgress> | null = null;

export function syncAllGrammarPacks(
  options: SyncAllGrammarPacksOptions = {},
): Promise<GrammarSyncProgress> {
  const database = options.database ?? db;
  if (database === db && inFlightGrammarSync && !options.force) {
    return inFlightGrammarSync;
  }

  const run = (async (): Promise<GrammarSyncProgress> => {
    const baseUrl = options.baseUrl ?? import.meta.env.BASE_URL ?? '/';
    const fetcher = options.fetcher ?? fetch;

    let manifest: GrammarManifest;
    try {
      const manifestRes = await fetcher(
        resolvePackUrl(baseUrl, 'packs/grammar/manifest.json'),
      );
      if (!manifestRes.ok) {
        const offlineState: GrammarSyncProgress = {
          status: 'offline',
          completedLevels: 0,
          totalLevels: 0,
          addedPoints: 0,
        };
        options.onProgress?.(offlineState);
        return offlineState;
      }
      manifest = (await manifestRes.json()) as GrammarManifest;
    } catch {
      const offlineState: GrammarSyncProgress = {
        status: 'offline',
        completedLevels: 0,
        totalLevels: 0,
        addedPoints: 0,
      };
      options.onProgress?.(offlineState);
      return offlineState;
    }

    const settings = await getSettings(database);
    const syncedMap = options.force ? {} : (settings.syncedGrammarLevels ?? {});
    const allLevelIds = Object.keys(manifest.levels);

    const pendingLevelIds = allLevelIds.filter(
      (levelId) => (syncedMap[levelId] ?? 0) < manifest.grammarVersion,
    );

    if (pendingLevelIds.length === 0) {
      const doneState: GrammarSyncProgress = {
        status: 'done',
        completedLevels: allLevelIds.length,
        totalLevels: allLevelIds.length,
        addedPoints: 0,
      };
      options.onProgress?.(doneState);
      return doneState;
    }

    if (options.priorityLevelId) {
      const idx = pendingLevelIds.indexOf(options.priorityLevelId);
      if (idx > 0) {
        pendingLevelIds.splice(idx, 1);
        pendingLevelIds.unshift(options.priorityLevelId);
      }
    }

    let completedLevels = allLevelIds.length - pendingLevelIds.length;
    let totalAddedPoints = 0;

    options.onProgress?.({
      status: 'syncing',
      completedLevels,
      totalLevels: allLevelIds.length,
      addedPoints: totalAddedPoints,
      currentLevelId: pendingLevelIds[0],
    });

    for (const levelId of pendingLevelIds) {
      const levelMeta = manifest.levels[levelId];
      if (!levelMeta) continue;

      try {
        const packRes = await fetcher(resolvePackUrl(baseUrl, levelMeta.file));
        if (!packRes.ok) continue;
        const pack = (await packRes.json()) as GrammarLevelPack;

        if (options.force) {
          const cur = await getSettings(database);
          const nextMap = { ...(cur.syncedGrammarLevels ?? {}) };
          delete nextMap[levelId];
          await database.settings.put({ ...cur, id: 'default', syncedGrammarLevels: nextMap });
        }

        const merged = await mergeGrammarPackIntoLevel(
          pack,
          manifest.grammarVersion,
          database,
        );
        totalAddedPoints += merged.addedPoints;
        completedLevels += 1;

        const progress: GrammarSyncProgress = {
          status: completedLevels >= allLevelIds.length ? 'done' : 'syncing',
          completedLevels,
          totalLevels: allLevelIds.length,
          addedPoints: totalAddedPoints,
          currentLevelId: levelId,
        };
        options.onLevelSynced?.(levelId, progress);
        options.onProgress?.(progress);
      } catch {
        // Keep syncing remaining levels or retry on next boot when online
      }

      await yieldToMainThread();
    }

    const finalState: GrammarSyncProgress = {
      status: 'done',
      completedLevels,
      totalLevels: allLevelIds.length,
      addedPoints: totalAddedPoints,
    };
    options.onProgress?.(finalState);
    return finalState;
  })().finally(() => {
    if (database === db) {
      inFlightGrammarSync = null;
    }
  });

  if (database === db) {
    inFlightGrammarSync = run;
  }
  return run;
}
