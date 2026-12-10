import type {
  BackupData,
  BackupPayload,
  Card,
  ImportParseResult,
  ImportRowError,
  ParsedWordRow,
} from './types';

const HEADER_TOKENS = new Set([
  'word',
  'term',
  'vocabulary',
  'คำศัพท์',
  'ศัพท์',
  '単語',
  '단어',
]);

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        const next = line[i + 1];
        if (next === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function detectDelimiter(nonEmptyLines: string[]): '\t' | ',' {
  const sample = nonEmptyLines.slice(0, 5);
  const tabLines = sample.filter((line) => line.includes('\t')).length;
  return tabLines > 0 ? '\t' : ',';
}

function isHeaderRow(cells: string[]): boolean {
  const first = (cells[0] ?? '').trim().toLowerCase();
  return HEADER_TOKENS.has(first);
}

export function parseDelimitedWords(text: string): ImportParseResult {
  const rawLines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const nonEmptyLines = rawLines.filter((line) => line.trim().length > 0);
  if (nonEmptyLines.length === 0) {
    return { rows: [], errors: [] };
  }

  const delimiter = detectDelimiter(nonEmptyLines);
  const rows: ParsedWordRow[] = [];
  const errors: ImportRowError[] = [];
  let checkedHeader = false;

  rawLines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      return;
    }

    const cells =
      delimiter === '\t'
        ? rawLine.split('\t').map((cell) => cell.trim())
        : splitCsvLine(rawLine);

    if (!checkedHeader) {
      checkedHeader = true;
      if (isHeaderRow(cells)) {
        return;
      }
    }

    // Support both compact 2-column (word, meaning) and full 4..6-column layout:
    // word | reading | pos | meaning | example | exampleTrans
    let word: string;
    let reading = '';
    let pos = '';
    let meaning: string;
    let example = '';
    let exampleTrans = '';

    if (cells.length === 2) {
      word = cells[0] ?? '';
      meaning = cells[1] ?? '';
    } else if (cells.length === 3) {
      word = cells[0] ?? '';
      reading = cells[1] ?? '';
      meaning = cells[2] ?? '';
    } else {
      word = cells[0] ?? '';
      reading = cells[1] ?? '';
      pos = cells[2] ?? '';
      meaning = cells[3] ?? '';
      example = cells[4] ?? '';
      exampleTrans = cells[5] ?? '';
    }

    if (!word) {
      errors.push({
        line: index + 1,
        raw: rawLine,
        reason: 'ไม่พบคำศัพท์ (คอลัมน์ word ว่างเปล่า)',
      });
      return;
    }

    if (!meaning) {
      errors.push({
        line: index + 1,
        raw: rawLine,
        reason: 'ไม่พบความหมาย (ต้องระบุอย่างน้อยคำศัพท์และความหมาย)',
      });
      return;
    }

    rows.push({
      word,
      reading,
      pos,
      meaning,
      example,
      exampleTrans,
    });
  });

  return { rows, errors };
}

function sanitizeTsvCell(value: string): string {
  return value.replace(/[\t\r\n]+/g, ' ').trim();
}

export function exportCardsToTsv(cards: Card[]): string {
  const header = ['word', 'reading', 'pos', 'meaning', 'example', 'exampleTrans'].join('\t');
  const lines = cards.map((card) =>
    [
      sanitizeTsvCell(card.word),
      sanitizeTsvCell(card.reading),
      sanitizeTsvCell(card.pos),
      sanitizeTsvCell(card.meaning),
      sanitizeTsvCell(card.example),
      sanitizeTsvCell(card.exampleTrans),
    ].join('\t'),
  );
  return [header, ...lines].join('\n');
}

export function createBackupPayload(
  data: BackupData,
  nowMs: number = Date.now(),
): BackupPayload {
  return {
    schemaVersion: 1,
    app: 'flash-card',
    exportedAt: nowMs,
    data,
  };
}

export function serializeBackupJson(payload: BackupPayload): string {
  return JSON.stringify(payload, null, 2);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseAndValidateBackupJson(
  jsonText: string,
): { ok: true; payload: BackupPayload } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'ไฟล์ไม่ใช่รูปแบบ JSON ที่ถูกต้อง' };
  }

  if (!isRecord(parsed)) {
    return { ok: false, error: 'โครงสร้างไฟล์สำรองข้อมูลไม่ถูกต้อง' };
  }

  if (parsed.schemaVersion !== 1 || parsed.app !== 'flash-card') {
    return { ok: false, error: 'เวอร์ชันหรือชนิดของไฟล์สำรองข้อมูลไม่รองรับ' };
  }

  if (typeof parsed.exportedAt !== 'number' || !Number.isFinite(parsed.exportedAt)) {
    return { ok: false, error: 'ไม่พบข้อมูลเวลาที่สำรองข้อมูล (exportedAt)' };
  }

  const data = parsed.data;
  if (!isRecord(data)) {
    return { ok: false, error: 'ไม่พบส่วนข้อมูลหลัก (data)' };
  }

  const requiredArrays = ['languages', 'levels', 'dayPacks', 'cards', 'reviewLogs'] as const;
  for (const key of requiredArrays) {
    if (!Array.isArray(data[key])) {
      return { ok: false, error: `ข้อมูลชุด "${key}" เสียหายหรือไม่ใช่รายการ` };
    }
  }

  if (data.grammarPoints !== undefined && !Array.isArray(data.grammarPoints)) {
    return { ok: false, error: 'ข้อมูลชุด "grammarPoints" เสียหายหรือไม่ใช่รายการ' };
  }

  if (!isRecord(data.settings) || data.settings.id !== 'default') {
    return { ok: false, error: 'ข้อมูลการตั้งค่า (settings) ไม่ถูกต้อง' };
  }

  return {
    ok: true,
    payload: parsed as unknown as BackupPayload,
  };
}
