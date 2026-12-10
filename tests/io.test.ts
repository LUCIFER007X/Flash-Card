import { describe, expect, it } from 'vitest';
import {
  createBackupPayload,
  exportCardsToTsv,
  parseAndValidateBackupJson,
  parseDelimitedWords,
  serializeBackupJson,
} from '@/domain/io';
import { createInitialSrsState } from '@/domain/srs';
import { DEFAULT_USER_SETTINGS, type Card } from '@/domain/types';

const NOW = Date.UTC(2026, 0, 15, 10, 0, 0);

describe('domain/io', () => {
  it('parses TSV with header row, skips blank lines, and reports invalid rows', () => {
    const input = [
      'word\treading\tpos\tmeaning\texample\texampleTrans',
      '食べる\tたべる (taberu)\tv.\tกิน\t朝ごはんを食べます。\tกินอาหารเช้า',
      '',
      '飲む\tのむ (nomu)\tv.\tดื่ม',
      'missingMeaningOnly',
    ].join('\n');

    const result = parseDelimitedWords(input);
    expect(result.rows).toHaveLength(2);
    expect(result.rows[0]).toEqual({
      word: '食べる',
      reading: 'たべる (taberu)',
      pos: 'v.',
      meaning: 'กิน',
      example: '朝ごはんを食べます。',
      exampleTrans: 'กินอาหารเช้า',
    });
    expect(result.rows[1]).toEqual({
      word: '飲む',
      reading: 'のむ (nomu)',
      pos: 'v.',
      meaning: 'ดื่ม',
      example: '',
      exampleTrans: '',
    });
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]?.line).toBe(5);
  });

  it('parses CSV with quoted fields containing commas and escaped quotes', () => {
    const csv = [
      'word,reading,pos,meaning,example,exampleTrans',
      '"ubiquitous","/juːˈbɪk.wɪ.təs/","adj.","มีอยู่ทั่วไป, พบได้ทุกหนทุกแห่ง","Smartphones are ubiquitous, ""even"" in remote areas.","สมาร์ตโฟนมีอยู่ทั่วไปแม้ในพื้นที่ห่างไกล"',
    ].join('\n');

    const result = parseDelimitedWords(csv);
    expect(result.errors).toHaveLength(0);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.meaning).toBe('มีอยู่ทั่วไป, พบได้ทุกหนทุกแห่ง');
    expect(result.rows[0]?.example).toBe('Smartphones are ubiquitous, "even" in remote areas.');
  });

  it('supports compact 2-column TSV (word + meaning) cleanly', () => {
    const input = 'apple\tแอปเปิล\nbanana\tกล้วย';
    const result = parseDelimitedWords(input);
    expect(result.errors).toHaveLength(0);
    expect(result.rows).toEqual([
      { word: 'apple', reading: '', pos: '', meaning: 'แอปเปิล', example: '', exampleTrans: '' },
      { word: 'banana', reading: '', pos: '', meaning: 'กล้วย', example: '', exampleTrans: '' },
    ]);
  });

  it('round-trips cards through exportCardsToTsv and parseDelimitedWords', () => {
    const cards: Card[] = [
      {
        id: 'c1',
        languageId: 'kr',
        levelId: 'kr-t1',
        dayPackId: 'kr-t1-day-1',
        word: '사랑',
        reading: 'sarang',
        pos: 'n.',
        meaning: 'ความรัก',
        example: '가족의 사랑은 크다.',
        exampleTrans: 'ความรักของครอบครัวยิ่งใหญ่',
        srs: createInitialSrsState(NOW),
        createdAt: NOW,
        updatedAt: NOW,
      },
    ];

    const tsv = exportCardsToTsv(cards);
    const parsed = parseDelimitedWords(tsv);
    expect(parsed.errors).toHaveLength(0);
    expect(parsed.rows).toHaveLength(1);
    expect(parsed.rows[0]?.word).toBe('사랑');
    expect(parsed.rows[0]?.meaning).toBe('ความรัก');
  });

  it('validates and round-trips full JSON backups and rejects corrupted payloads', () => {
    const payload = createBackupPayload(
      {
        languages: [
          {
            id: 'jp',
            code: 'JP',
            name: 'Japanese',
            nativeName: '日本語',
            levelSystem: 'JLPT N5–N1',
            ttsLang: 'ja-JP',
            order: 1,
          },
        ],
        levels: [],
        dayPacks: [],
        cards: [],
        reviewLogs: [],
        settings: DEFAULT_USER_SETTINGS,
      },
      NOW,
    );

    const json = serializeBackupJson(payload);
    const restored = parseAndValidateBackupJson(json);
    expect(restored.ok).toBe(true);
    if (restored.ok) {
      expect(restored.payload.schemaVersion).toBe(1);
      expect(restored.payload.data.languages).toHaveLength(1);
    }

    expect(parseAndValidateBackupJson('not json').ok).toBe(false);
    expect(parseAndValidateBackupJson(JSON.stringify({ schemaVersion: 99 })).ok).toBe(false);
    expect(
      parseAndValidateBackupJson(
        JSON.stringify({ schemaVersion: 1, app: 'flash-card', exportedAt: NOW, data: {} }),
      ).ok,
    ).toBe(false);
  });
});
