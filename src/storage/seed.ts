import { buildDayPackId } from '@/domain/dayPack';
import { createInitialSrsState } from '@/domain/srs';
import {
  DEFAULT_USER_SETTINGS,
  type Card,
  type DayPack,
  type Language,
  type Level,
} from '@/domain/types';
import { db, type FlashcardDB } from './db';
import { EN_SEED_PACKS } from './seed/en';
import { JP_SEED_PACKS } from './seed/jp';
import { KR_SEED_PACKS } from './seed/kr';
import type { SeedDayPackSpec } from './seed/types';

export const STARTER_LANGUAGES: readonly Language[] = [
  {
    id: 'jp',
    code: 'JP',
    name: 'Japanese',
    nativeName: '日本語',
    levelSystem: 'JLPT N5–N1',
    ttsLang: 'ja-JP',
    order: 1,
  },
  {
    id: 'en',
    code: 'EN',
    name: 'English',
    nativeName: 'English',
    levelSystem: 'CEFR A1–C1',
    ttsLang: 'en-US',
    order: 2,
  },
  {
    id: 'kr',
    code: 'KR',
    name: 'Korean',
    nativeName: '한국어',
    levelSystem: 'TOPIK I–II (Lv.1–6)',
    ttsLang: 'ko-KR',
    order: 3,
  },
];

export const STARTER_LEVELS: readonly Level[] = [
  // Japanese JLPT N5–N1
  { id: 'jp-n5', languageId: 'jp', code: 'N5', label: 'JLPT N5', subtitle: 'พื้นฐานเริ่มต้น ชีวิตประจำวัน', order: 1 },
  { id: 'jp-n4', languageId: 'jp', code: 'N4', label: 'JLPT N4', subtitle: 'สนทนาทั่วไปและกิจวัตร', order: 2 },
  { id: 'jp-n3', languageId: 'jp', code: 'N3', label: 'JLPT N3', subtitle: 'ระดับกลาง สังคมและการทำงาน', order: 3 },
  { id: 'jp-n2', languageId: 'jp', code: 'N2', label: 'JLPT N2', subtitle: 'ธุรกิจ บทความ และข่าวสาร', order: 4 },
  { id: 'jp-n1', languageId: 'jp', code: 'N1', label: 'JLPT N1', subtitle: 'ระดับสูง ภาษาทางการและวิชาการ', order: 5 },

  // English CEFR A1–C1
  { id: 'en-a1', languageId: 'en', code: 'A1', label: 'CEFR A1', subtitle: 'พื้นฐานเริ่มต้น คำศัพท์ประจำวัน', order: 1 },
  { id: 'en-a2', languageId: 'en', code: 'A2', label: 'CEFR A2', subtitle: 'กิจวัตร การเดินทาง และบทสนทนาสั้น', order: 2 },
  { id: 'en-b1', languageId: 'en', code: 'B1', label: 'CEFR B1', subtitle: 'ระดับกลาง การทำงานและการแสดงความเห็น', order: 3 },
  { id: 'en-b2', languageId: 'en', code: 'B2', label: 'CEFR B2', subtitle: 'สื่อสารมืออาชีพและสื่อทั่วไป', order: 4 },
  { id: 'en-c1', languageId: 'en', code: 'C1', label: 'CEFR C1', subtitle: 'ระดับสูง ถ้อยคำละเอียดอ่อนและวิชาการ', order: 5 },

  // Korean TOPIK I (Lv.1-2) & TOPIK II (Lv.3-6)
  { id: 'kr-t1', languageId: 'kr', code: 'Lv.1', label: 'TOPIK 1', subtitle: 'TOPIK I · พื้นฐานเริ่มต้น', order: 1 },
  { id: 'kr-t2', languageId: 'kr', code: 'Lv.2', label: 'TOPIK 2', subtitle: 'TOPIK I · ชีวิตประจำวันและกิจวัตร', order: 2 },
  { id: 'kr-t3', languageId: 'kr', code: 'Lv.3', label: 'TOPIK 3', subtitle: 'TOPIK II · ระดับกลาง ชีวิตสังคม', order: 3 },
  { id: 'kr-t4', languageId: 'kr', code: 'Lv.4', label: 'TOPIK 4', subtitle: 'TOPIK II · การทำงานและการสื่อสาร', order: 4 },
  { id: 'kr-t5', languageId: 'kr', code: 'Lv.5', label: 'TOPIK 5', subtitle: 'TOPIK II · ข่าวสาร สังคม และเศรษฐกิจ', order: 5 },
  { id: 'kr-t6', languageId: 'kr', code: 'Lv.6', label: 'TOPIK 6', subtitle: 'TOPIK II · วิชาการและภาษาทางการระดับสูง', order: 6 },
];

export interface StarterDataset {
  languages: Language[];
  levels: Level[];
  dayPacks: DayPack[];
  cards: Card[];
}

export function buildStarterDataset(baseNowMs: number = Date.now()): StarterDataset {
  const levelById = new Map<string, Level>();
  for (const level of STARTER_LEVELS) {
    levelById.set(level.id, level);
  }

  const allSpecs: readonly SeedDayPackSpec[] = [
    ...JP_SEED_PACKS,
    ...EN_SEED_PACKS,
    ...KR_SEED_PACKS,
  ];

  const dayPacks: DayPack[] = [];
  const cards: Card[] = [];
  let sequence = 0;

  for (const spec of allSpecs) {
    const level = levelById.get(spec.levelId);
    if (!level) {
      throw new Error(`Unknown starter levelId: ${spec.levelId}`);
    }

    const dayPackId = buildDayPackId(spec.levelId, spec.dayNumber);
    const packCreatedAt = baseNowMs + sequence;
    sequence += 1;

    dayPacks.push({
      id: dayPackId,
      languageId: level.languageId,
      levelId: spec.levelId,
      dayNumber: spec.dayNumber,
      title: spec.title,
      targetSize: 10,
      createdAt: packCreatedAt,
    });

    spec.words.forEach((entry, index) => {
      const cardTs = baseNowMs + sequence;
      sequence += 1;
      const padded = String(index + 1).padStart(2, '0');
      cards.push({
        id: `${dayPackId}-${padded}`,
        languageId: level.languageId,
        levelId: spec.levelId,
        dayPackId,
        word: entry.word,
        reading: entry.reading,
        pos: entry.pos,
        meaning: entry.meaning,
        example: entry.example,
        exampleTrans: entry.exampleTrans,
        srs: createInitialSrsState(cardTs),
        createdAt: cardTs,
        updatedAt: cardTs,
      });
    });
  }

  return {
    languages: STARTER_LANGUAGES.map((item) => ({ ...item })),
    levels: STARTER_LEVELS.map((item) => ({ ...item })),
    dayPacks,
    cards,
  };
}

const inFlightSeeds = new Map<string, Promise<boolean>>();

/**
 * Seeds the IndexedDB database with JP (JLPT N5–N1), EN (CEFR A1–C1), and KR (TOPIK 1–6)
 * starter packs if empty. Safe under concurrent calls (e.g. React StrictMode double mount).
 * Returns true if seed data was inserted, false if the database was already populated.
 */
export function seedDatabaseIfEmpty(database: FlashcardDB = db): Promise<boolean> {
  const key = database.name;
  const existingPromise = inFlightSeeds.get(key);
  if (existingPromise) {
    return existingPromise;
  }

  const run = database
    .transaction(
      'rw',
      [
        database.languages,
        database.levels,
        database.dayPacks,
        database.cards,
        database.settings,
      ],
      async () => {
        const settingsExisting = await database.settings.get('default');
        if (!settingsExisting) {
          await database.settings.put({ ...DEFAULT_USER_SETTINGS });
        }

        const languageCount = await database.languages.count();
        if (languageCount > 0) {
          return false;
        }

        const dataset = buildStarterDataset();
        await database.languages.bulkPut(dataset.languages);
        await database.levels.bulkPut(dataset.levels);
        await database.dayPacks.bulkPut(dataset.dayPacks);
        await database.cards.bulkPut(dataset.cards);
        return true;
      },
    )
    .finally(() => {
      inFlightSeeds.delete(key);
    });

  inFlightSeeds.set(key, run);
  return run;
}
