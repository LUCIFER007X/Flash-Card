import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { parseAndValidateBackupJson, serializeBackupJson } from '@/domain/io';
import {
  mergeGrammarPackIntoLevel,
  syncAllGrammarPacks,
  type GrammarLevelPack,
  type GrammarManifest,
} from '@/storage/catalogSync';
import { createFlashcardDb, type FlashcardDB } from '@/storage/db';
import {
  addGrammarPoint,
  commitGrammarReview,
  commitReview,
  deleteGrammarPoint,
  exportFullBackup,
  getCardsByLevel,
  getGrammarByLanguage,
  getGrammarByLevel,
  getLanguages,
  getLevelsByLanguage,
  restoreBackup,
  setGrammarStatus,
} from '@/storage/repositories';
import {
  buildStarterDataset,
  ensureStarterLanguagesAndLevels,
  seedDatabaseIfEmpty,
} from '@/storage/seed';

let testDb: FlashcardDB;
let seq = 0;

beforeEach(() => {
  seq += 1;
  testDb = createFlashcardDb(`flashcard-grammar-test-${Date.now()}-${seq}`);
});

afterEach(async () => {
  await testDb.delete();
});

describe('storage/grammar & Dexie v2 schema', () => {
  it('supports Dexie v2 grammarPoints CRUD and sorting by order', async () => {
    const second = await addGrammarPoint(
      {
        languageId: 'zh',
        levelId: 'zh-hsk1',
        pattern: '在 + สถานที่ + กริยา',
        reading: 'zài + place + V',
        formula: 'S + 在 + Place + V',
        meaning: 'ทำกริยาที่สถานที่ใดสถานที่หนึ่ง · to do something at a place',
        explanation: 'ใช้บอกตำแหน่งที่เกิดการกระทำ โดยวางวลีบอกสถานที่ไว้หน้ากริยาหลัก',
        examples: [
          {
            sentence: '我在图书馆学习。',
            reading: 'Wǒ zài túshūguǎn xuéxí.',
            translation: 'ฉันเรียนอยู่ที่ห้องสมุด',
          },
        ],
        cloze: {
          prompt: '我 ___ 图书馆学习。',
          answer: '在',
          hint: 'อยู่ที่',
        },
        status: 'new',
        order: 2,
      },
      testDb,
    );

    const first = await addGrammarPoint(
      {
        languageId: 'zh',
        levelId: 'zh-hsk1',
        pattern: 'A 是 B',
        reading: 'A shì B',
        formula: 'N1 + 是 + N2',
        meaning: 'คือ, เป็น · A is B',
        explanation: 'เชื่อมคำนามสองคำเพื่อระบุสถานะหรือตัวตน',
        examples: [
          {
            sentence: '我是学生。',
            reading: 'Wǒ shì xuésheng.',
            translation: 'ฉันเป็นนักเรียน',
          },
        ],
        status: 'new',
        order: 1,
      },
      testDb,
    );

    const hsk2Point = await addGrammarPoint(
      {
        languageId: 'zh',
        levelId: 'zh-hsk2',
        pattern: '因为……所以……',
        reading: 'yīnwèi ... suǒyǐ ...',
        formula: '因为 + Reason，所以 + Result',
        meaning: 'เพราะว่า...ดังนั้น... · because ... therefore ...',
        explanation: 'ใช้เชื่อมประโยคเหตุและผล',
        examples: [
          {
            sentence: '因为下雨，所以我没去。',
            reading: 'Yīnwèi xiàyǔ, suǒyǐ wǒ méi qù.',
            translation: 'เพราะฝนตก ดังนั้นฉันจึงไม่ได้ไป',
          },
        ],
        status: 'new',
        order: 1,
      },
      testDb,
    );

    const hsk1List = await getGrammarByLevel('zh-hsk1', testDb);
    expect(hsk1List.map((g) => g.id)).toEqual([first.id, second.id]);

    const zhList = await getGrammarByLanguage('zh', testDb);
    expect(zhList).toHaveLength(3);
    expect(zhList.map((g) => g.id)).toContain(hsk2Point.id);

    await deleteGrammarPoint(first.id, testDb);
    const afterDelete = await getGrammarByLevel('zh-hsk1', testDb);
    expect(afterDelete.map((g) => g.id)).toEqual([second.id]);
  });

  it('ensureStarterLanguagesAndLevels upgrades an existing 3-language DB by inserting only missing ZH data non-destructively', async () => {
    const fullStarter = buildStarterDataset(1_700_000_000_000);

    // Seed a legacy 3-language DB (JP, EN, KR only — no ZH)
    await testDb.languages.bulkPut(fullStarter.languages.filter((l) => l.id !== 'zh'));
    await testDb.levels.bulkPut(fullStarter.levels.filter((l) => l.languageId !== 'zh'));
    await testDb.dayPacks.bulkPut(fullStarter.dayPacks.filter((p) => p.languageId !== 'zh'));
    await testDb.cards.bulkPut(fullStarter.cards.filter((c) => c.languageId !== 'zh'));

    // Simulate existing user review progress on JP N5 card
    const jpN5Cards = await getCardsByLevel('jp-n5', testDb);
    const mizu = jpN5Cards[0]!;
    await commitReview(
      { cardId: mizu.id, rating: 4, mode: 'flip', nowMs: 1_700_000_500_000 },
      testDb,
    );

    expect(await testDb.languages.count()).toBe(3);
    expect(await testDb.levels.count()).toBe(16);
    expect(await testDb.cards.count()).toBe(220);

    // Run non-destructive starter migration
    const result = await ensureStarterLanguagesAndLevels(testDb);
    expect(result).toEqual({
      addedLanguages: 1,
      addedLevels: 7,
      addedDayPacks: 7,
      addedCards: 70,
    });

    const languages = await getLanguages(testDb);
    expect(languages.map((l) => l.code)).toEqual(['JP', 'EN', 'KR', 'ZH']);
    expect(await getLevelsByLanguage('zh', testDb)).toHaveLength(7);
    expect(await testDb.cards.count()).toBe(290);

    // Verify existing JP SRS progress was NOT overwritten
    const mizuAfter = (await testDb.cards.get(mizu.id))!;
    expect(mizuAfter.srs.state).toBe('Review');
    expect(mizuAfter.srs.reps).toBe(1);

    // Re-running is idempotent and inserts 0 rows
    const secondRun = await ensureStarterLanguagesAndLevels(testDb);
    expect(secondRun).toEqual({
      addedLanguages: 0,
      addedLevels: 0,
      addedDayPacks: 0,
      addedCards: 0,
    });
  });

  it('commits grammar reviews with FSRS status transitions and supports manual setGrammarStatus', async () => {
    const point = await addGrammarPoint(
      {
        languageId: 'jp',
        levelId: 'jp-n5',
        pattern: '〜ている',
        reading: '~te iru',
        formula: 'V-て + いる',
        meaning: 'กำลังทำอยู่ / สภาพต่อเนื่อง · ongoing action or state',
        explanation: 'ใช้บอกการกระทำที่กำลังดำเนินอยู่หรือสภาพที่คงอยู่',
        examples: [
          {
            sentence: '今、本を読んでいます。',
            reading: 'いま、ほんをよんでいます。',
            translation: 'ตอนนี้กำลังอ่านหนังสืออยู่',
          },
        ],
        status: 'new',
        order: 1,
      },
      testDb,
    );

    // Rating 1 (Again) -> Learning state -> status = 'learning'
    const afterAgain = await commitGrammarReview(
      { grammarId: point.id, rating: 1, nowMs: 1_700_000_100_000 },
      testDb,
    );
    expect(afterAgain.status).toBe('learning');
    expect(afterAgain.srs.reps).toBe(1);

    // Rating 4 (Easy) -> Review state & not weak -> status = 'mastered'
    const afterEasy = await commitGrammarReview(
      { grammarId: point.id, rating: 4, nowMs: 1_700_000_200_000 },
      testDb,
    );
    expect(afterEasy.srs.state).toBe('Review');
    expect(afterEasy.status).toBe('mastered');

    // Manual status override
    const manual = await setGrammarStatus(point.id, 'learning', testDb);
    expect(manual?.status).toBe('learning');

    const missing = await setGrammarStatus('non-existent-id', 'mastered', testDb);
    expect(missing).toBeNull();
  });

  it('mergeGrammarPackIntoLevel is idempotent and preserves existing status & SRS by id or pattern', async () => {
    const v1Pack: GrammarLevelPack = {
      levelId: 'zh-hsk1',
      languageId: 'zh',
      count: 2,
      entries: [
        {
          id: 'zh-hsk1-g01',
          pattern: 'A 是 B',
          reading: 'A shì B',
          formula: 'N1 + 是 + N2',
          meaning: 'คือ · A is B',
          explanation: 'คำอธิบาย v1',
          examples: [{ sentence: '我是老师。', translation: 'ฉันเป็นครู' }],
        },
        {
          id: 'zh-hsk1-g02',
          pattern: '……吗？',
          reading: '... ma?',
          formula: 'Statement + 吗？',
          meaning: 'ไหม · yes/no question',
          explanation: 'ประโยคคำถามใช่หรือไม่',
          examples: [{ sentence: '你好吗？', translation: 'สบายดีไหม' }],
        },
      ],
    };

    const first = await mergeGrammarPackIntoLevel(v1Pack, 1, testDb, 1_700_000_000_000);
    expect(first).toEqual({ addedPoints: 2, updatedPoints: 0, skipped: false });

    // Repeat with same version -> skipped
    const repeat = await mergeGrammarPackIntoLevel(v1Pack, 1, testDb, 1_700_000_010_000);
    expect(repeat).toEqual({ addedPoints: 0, updatedPoints: 0, skipped: true });

    // User masters g01 via review and manually marks a pattern-matched custom point
    await commitGrammarReview(
      { grammarId: 'zh-hsk1-g01', rating: 4, nowMs: 1_700_000_020_000 },
      testDb,
    );
    await setGrammarStatus('zh-hsk1-g02', 'learning', testDb);

    // v2 pack updates g01 by id, matches g02 by pattern even with a different entry id, and adds g03
    const v2Pack: GrammarLevelPack = {
      levelId: 'zh-hsk1',
      languageId: 'zh',
      count: 3,
      entries: [
        {
          id: 'zh-hsk1-g01',
          pattern: 'A 是 B',
          reading: 'A shì B',
          formula: 'N1 + 是 + N2',
          meaning: 'คือ, เป็น · A is B (updated)',
          explanation: 'คำอธิบาย v2 ที่ละเอียดขึ้น',
          examples: [{ sentence: '我是学生。', translation: 'ฉันเป็นนักเรียน' }],
        },
        {
          id: 'zh-hsk1-g02-renamed',
          pattern: '……吗？',
          reading: '... ma?',
          formula: 'Statement + 吗？',
          meaning: 'ไหม, หรือไม่ · yes/no question',
          explanation: 'คำอธิบาย v2',
          examples: [{ sentence: '你忙吗？', translation: 'คุณยุ่งไหม' }],
        },
        {
          id: 'zh-hsk1-g03',
          pattern: '不 + กริยา',
          reading: 'bù + V',
          formula: 'S + 不 + V/Adj',
          meaning: 'ไม่ · negation',
          explanation: 'ใช้ปฏิเสธในปัจจุบันหรืออนาคต',
          examples: [{ sentence: '我不喝咖啡。', translation: 'ฉันไม่ดื่มกาแฟ' }],
        },
      ],
    };

    const upgrade = await mergeGrammarPackIntoLevel(v2Pack, 2, testDb, 1_700_000_030_000);
    expect(upgrade).toEqual({ addedPoints: 1, updatedPoints: 2, skipped: false });

    const points = await getGrammarByLevel('zh-hsk1', testDb);
    expect(points).toHaveLength(3);

    const g01 = points.find((p) => p.id === 'zh-hsk1-g01')!;
    expect(g01.meaning).toBe('คือ, เป็น · A is B (updated)');
    expect(g01.status).toBe('mastered');
    expect(g01.srs.reps).toBe(1);
    expect(g01.srs.state).toBe('Review');

    // Matched by pattern preserved existing id and status
    const g02 = points.find((p) => p.id === 'zh-hsk1-g02')!;
    expect(g02.status).toBe('learning');
    expect(g02.explanation).toBe('คำอธิบาย v2');

    const g03 = points.find((p) => p.id === 'zh-hsk1-g03')!;
    expect(g03.status).toBe('new');
  });

  it('syncAllGrammarPacks prioritizes priorityLevelId first and handles offline fallback gracefully', async () => {
    const manifest: GrammarManifest = {
      grammarVersion: 1,
      generatedAt: '2026-12-10T00:00:00.000Z',
      totalPoints: 2,
      levels: {
        'jp-n5': { languageId: 'jp', count: 1, file: 'packs/grammar/jp-n5.json' },
        'zh-hsk1': { languageId: 'zh', count: 1, file: 'packs/grammar/zh-hsk1.json' },
      },
    };

    const payloads: Record<string, unknown> = {
      '/Flash-Card/packs/grammar/manifest.json': manifest,
      '/Flash-Card/packs/grammar/jp-n5.json': {
        levelId: 'jp-n5',
        languageId: 'jp',
        count: 1,
        entries: [
          {
            id: 'jp-n5-g01',
            pattern: '〜は〜です',
            formula: 'N1 + は + N2 + です',
            meaning: 'คือ · is / am / are',
            explanation: 'รูปประโยคพื้นฐานบอกเล่า',
            examples: [{ sentence: '私は学生です。', translation: 'ฉันเป็นนักเรียน' }],
          },
        ],
      },
      '/Flash-Card/packs/grammar/zh-hsk1.json': {
        levelId: 'zh-hsk1',
        languageId: 'zh',
        count: 1,
        entries: [
          {
            id: 'zh-hsk1-g01',
            pattern: 'A 是 B',
            formula: 'N1 + 是 + N2',
            meaning: 'คือ · A is B',
            explanation: 'เชื่อมคำนาม',
            examples: [{ sentence: '我是学生。', translation: 'ฉันเป็นนักเรียน' }],
          },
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

    const progress = await syncAllGrammarPacks({
      priorityLevelId: 'zh-hsk1',
      baseUrl: '/Flash-Card/',
      fetcher: mockFetch,
      database: testDb,
      onLevelSynced: (levelId) => syncedOrder.push(levelId),
    });

    expect(progress.status).toBe('done');
    expect(progress.addedPoints).toBe(2);
    expect(syncedOrder).toEqual(['zh-hsk1', 'jp-n5']);

    // Offline fallback
    const offline = await syncAllGrammarPacks({
      baseUrl: '/Flash-Card/',
      fetcher: (async () => {
        throw new Error('Offline');
      }) as typeof fetch,
      database: testDb,
    });
    expect(offline.status).toBe('offline');
  });

  it('supports backward-compatible v1 backups (without grammarPoints) and v2 round-trip (with grammarPoints)', async () => {
    await seedDatabaseIfEmpty(testDb);
    const added = await addGrammarPoint(
      {
        languageId: 'zh',
        levelId: 'zh-hsk3',
        pattern: '把 + กรรม + กริยา',
        reading: 'bǎ + O + V',
        formula: 'S + 把 + O + V + Complement',
        meaning: 'จัดการกับกรรมให้เกิดผลลัพธ์ · disposal construction',
        explanation: 'เน้นผลลัพธ์ที่เกิดขึ้นกับกรรมหลังจากการกระทำ',
        examples: [
          {
            sentence: '请把门关上。',
            reading: 'Qǐng bǎ mén guān shàng.',
            translation: 'กรุณาปิดประตูด้วย',
          },
        ],
        cloze: {
          prompt: '请 ___ 门关上。',
          answer: '把',
        },
        status: 'new',
        order: 1,
      },
      testDb,
    );
    await commitGrammarReview(
      { grammarId: added.id, rating: 4, nowMs: 1_700_000_400_000 },
      testDb,
    );

    // 1. Export full backup including grammarPoints and round-trip
    const backup = await exportFullBackup(testDb, 1_700_000_500_000);
    expect(backup.schemaVersion).toBe(1);
    expect(backup.data.grammarPoints).toHaveLength(1);

    const jsonText = serializeBackupJson(backup);
    const validated = parseAndValidateBackupJson(jsonText);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;

    await Promise.all([
      testDb.languages.clear(),
      testDb.levels.clear(),
      testDb.dayPacks.clear(),
      testDb.cards.clear(),
      testDb.reviewLogs.clear(),
      testDb.grammarPoints.clear(),
      testDb.settings.clear(),
    ]);

    await restoreBackup(validated.payload, 'replace', testDb);
    const restoredGrammar = await getGrammarByLevel('zh-hsk3', testDb);
    expect(restoredGrammar).toHaveLength(1);
    expect(restoredGrammar[0]?.status).toBe('mastered');
    expect(restoredGrammar[0]?.cloze?.answer).toBe('把');

    // 2. Legacy v1 backup without grammarPoints key validates and restores cleanly
    const legacyObj = JSON.parse(jsonText) as {
      data: Record<string, unknown>;
    };
    delete legacyObj.data.grammarPoints;
    const legacyValidated = parseAndValidateBackupJson(JSON.stringify(legacyObj));
    expect(legacyValidated.ok).toBe(true);
    if (!legacyValidated.ok) return;

    // Merge mode keeps existing grammarPoints intact
    await restoreBackup(legacyValidated.payload, 'merge', testDb);
    expect(await testDb.grammarPoints.count()).toBe(1);

    // Replace mode clears grammarPoints cleanly without error
    await restoreBackup(legacyValidated.payload, 'replace', testDb);
    expect(await testDb.grammarPoints.count()).toBe(0);

    // 3. Invalid non-array grammarPoints is rejected by validator
    const corruptObj = JSON.parse(jsonText) as {
      data: Record<string, unknown>;
    };
    corruptObj.data.grammarPoints = 'not-an-array';
    const corruptValidated = parseAndValidateBackupJson(JSON.stringify(corruptObj));
    expect(corruptValidated.ok).toBe(false);
  });
});
