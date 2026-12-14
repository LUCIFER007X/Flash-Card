import {
  DEFAULT_USER_SETTINGS,
  type Card,
  type DayPack,
  type GrammarPoint,
  type Language,
  type Level,
  type ReviewLog,
  type UserSettings,
} from '@/domain/types';
import { db, type FlashcardDB } from './db';
import { getSettings } from './repositories';
import {
  seedDatabaseIfEmpty,
  STARTER_LANGUAGES,
  STARTER_LEVELS,
} from './seed';
import { supabase } from './supabase';

export interface CloudSyncPayload {
  version: 1;
  updatedAt: number;
  settings: Omit<UserSettings, 'syncedCatalogLevels' | 'syncedGrammarLevels'>;
  customLanguages: Language[];
  languageVoices: Record<string, string | undefined>;
  customLevels: Level[];
  customDayPacks: DayPack[];
  cards: Card[];
  reviewLogs: ReviewLog[];
  grammarPoints: GrammarPoint[];
}

const STARTER_LANGUAGE_IDS = new Set(STARTER_LANGUAGES.map((l) => l.id));
const STARTER_LEVEL_IDS = new Set(STARTER_LEVELS.map((lv) => lv.id));

function isCatalogOrStarterCardId(cardId: string): boolean {
  return cardId.includes('-cat-v') || /-day-\d+-\d+$/.test(cardId);
}

function shouldSyncCard(card: Card): boolean {
  return (
    card.srs.reps > 0 ||
    card.srs.state !== 'New' ||
    Boolean(card.bookmarked) ||
    Boolean(card.note && card.note.trim().length > 0) ||
    !isCatalogOrStarterCardId(card.id)
  );
}

function shouldSyncGrammar(point: GrammarPoint): boolean {
  return (
    point.status !== 'new' ||
    point.srs.reps > 0 ||
    point.id.startsWith('gram-')
  );
}

export async function buildCloudSyncPayload(
  database: FlashcardDB = db,
  nowMs: number = Date.now(),
): Promise<CloudSyncPayload> {
  const [languages, levels, dayPacks, allCards, reviewLogs, allGrammar, settings] =
    await Promise.all([
      database.languages.toArray(),
      database.levels.toArray(),
      database.dayPacks.toArray(),
      database.cards.toArray(),
      database.reviewLogs.toArray(),
      database.grammarPoints.toArray(),
      getSettings(database),
    ]);

  const customLanguages = languages.filter((l) => !STARTER_LANGUAGE_IDS.has(l.id));
  const languageVoices: Record<string, string | undefined> = {};
  for (const lang of languages) {
    if (lang.preferredVoiceURI) {
      languageVoices[lang.id] = lang.preferredVoiceURI;
    }
  }

  const customLevels = levels.filter((lv) => !STARTER_LEVEL_IDS.has(lv.id));
  const cards = allCards.filter(shouldSyncCard);
  const syncedPackIds = new Set(cards.map((c) => c.dayPackId));
  const customDayPacks = dayPacks.filter(
    (dp) => !STARTER_LEVEL_IDS.has(dp.levelId) || syncedPackIds.has(dp.id),
  );
  const grammarPoints = allGrammar.filter(shouldSyncGrammar);

  const {
    syncedCatalogLevels: _ignoredCatalog,
    syncedGrammarLevels: _ignoredGrammar,
    ...syncableSettings
  } = settings;
  void _ignoredCatalog;
  void _ignoredGrammar;

  return {
    version: 1,
    updatedAt: nowMs,
    settings: syncableSettings,
    customLanguages,
    languageVoices,
    customLevels,
    customDayPacks,
    cards,
    reviewLogs,
    grammarPoints,
  };
}

export async function mergeCloudSyncPayload(
  payload: Partial<CloudSyncPayload>,
  database: FlashcardDB = db,
): Promise<void> {
  if (!payload || payload.version !== 1) {
    return;
  }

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
      const localSettings = await getSettings(database);
      const localSettingsUpdatedAt = localSettings.updatedAt ?? 0;
      const remoteSettingsUpdatedAt =
        payload.settings?.updatedAt ?? payload.updatedAt ?? 0;
      const remoteSettingsNewer = remoteSettingsUpdatedAt > localSettingsUpdatedAt;

      if (Array.isArray(payload.customLanguages) && payload.customLanguages.length > 0) {
        await database.languages.bulkPut(payload.customLanguages);
      }

      if (
        remoteSettingsNewer &&
        payload.languageVoices &&
        typeof payload.languageVoices === 'object'
      ) {
        const allLangs = await database.languages.toArray();
        for (const lang of allLangs) {
          const nextVoice = payload.languageVoices[lang.id];
          if (lang.preferredVoiceURI !== nextVoice) {
            await database.languages.update(lang.id, { preferredVoiceURI: nextVoice });
          }
        }
      }

      if (Array.isArray(payload.customLevels) && payload.customLevels.length > 0) {
        await database.levels.bulkPut(payload.customLevels);
      }

      if (Array.isArray(payload.customDayPacks) && payload.customDayPacks.length > 0) {
        const existingPackIds = new Set(
          await database.dayPacks.toCollection().primaryKeys(),
        );
        const missingPacks = payload.customDayPacks.filter(
          (dp) => !existingPackIds.has(dp.id),
        );
        if (missingPacks.length > 0) {
          await database.dayPacks.bulkPut(missingPacks);
        }
      }

      if (Array.isArray(payload.cards) && payload.cards.length > 0) {
        const localCards = await database.cards.bulkGet(
          payload.cards.map((c) => c.id),
        );
        const cardsToPut: Card[] = [];
        for (let i = 0; i < payload.cards.length; i += 1) {
          const remote = payload.cards[i]!;
          const local = localCards[i];
          if (!local || remote.updatedAt >= local.updatedAt) {
            cardsToPut.push(remote);
          }
        }
        if (cardsToPut.length > 0) {
          await database.cards.bulkPut(cardsToPut);
        }
      }

      if (Array.isArray(payload.reviewLogs) && payload.reviewLogs.length > 0) {
        await database.reviewLogs.bulkPut(payload.reviewLogs);
      }

      if (Array.isArray(payload.grammarPoints) && payload.grammarPoints.length > 0) {
        const localPoints = await database.grammarPoints.bulkGet(
          payload.grammarPoints.map((g) => g.id),
        );
        const pointsToPut: GrammarPoint[] = [];
        for (let i = 0; i < payload.grammarPoints.length; i += 1) {
          const remote = payload.grammarPoints[i]!;
          const local = localPoints[i];
          if (!local || remote.updatedAt >= local.updatedAt) {
            pointsToPut.push(remote);
          }
        }
        if (pointsToPut.length > 0) {
          await database.grammarPoints.bulkPut(pointsToPut);
        }
      }

      if (
        remoteSettingsNewer &&
        payload.settings &&
        typeof payload.settings === 'object'
      ) {
        await database.settings.put({
          ...DEFAULT_USER_SETTINGS,
          ...localSettings,
          ...payload.settings,
          updatedAt: remoteSettingsUpdatedAt,
          id: 'default',
          // Always preserve local catalog/grammar sync watermarks for this device.
          syncedCatalogLevels: localSettings.syncedCatalogLevels,
          syncedGrammarLevels: localSettings.syncedGrammarLevels,
        });
      }
    },
  );
}

export async function syncWithCloud(
  userId: string,
  database: FlashcardDB = db,
): Promise<{ syncedAt: number }> {
  if (!supabase) {
    throw new Error('ยังไม่ได้ตั้งค่า Supabase');
  }

  // Ensure starter languages/levels exist before merging cloud custom data on a fresh device.
  await seedDatabaseIfEmpty(database);

  const { data: row, error: pullError } = await supabase
    .from('user_sync_state')
    .select('payload')
    .eq('user_id', userId)
    .maybeSingle();

  if (pullError) {
    throw new Error(pullError.message);
  }

  if (row?.payload && typeof row.payload === 'object') {
    await mergeCloudSyncPayload(row.payload as Partial<CloudSyncPayload>, database);
  }

  const syncedAt = Date.now();
  const mergedPayload = await buildCloudSyncPayload(database, syncedAt);

  const { error: pushError } = await supabase.from('user_sync_state').upsert(
    {
      user_id: userId,
      payload: mergedPayload,
      updated_at: new Date(syncedAt).toISOString(),
    },
    { onConflict: 'user_id' },
  );

  if (pushError) {
    throw new Error(pushError.message);
  }

  return { syncedAt };
}
