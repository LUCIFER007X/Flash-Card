/**
 * Builds the 4-language grammar dataset packs (23 levels across JP, EN, KR, ZH)
 * into `public/packs/grammar/<levelId>.json` and `public/packs/grammar/manifest.json`.
 *
 * Usage:
 *   node scripts/build-grammar-packs.mjs
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { EN_GRAMMAR_CURRICULUM } from './grammar-curated/en.mjs';
import { KR_GRAMMAR_CURRICULUM } from './grammar-curated/kr.mjs';
import { ZH_GRAMMAR_CURRICULUM } from './grammar-curated/zh.mjs';

const OUT_DIR = path.resolve(import.meta.dirname, '..', 'public', 'packs', 'grammar');
const GRAMMAR_VERSION = 1;

const JP_LEVELS = ['n5', 'n4', 'n3', 'n2', 'n1'];
const EN_LEVELS = ['en-a1', 'en-a2', 'en-b1', 'en-b2', 'en-c1'];
const KR_LEVELS = ['kr-t1', 'kr-t2', 'kr-t3', 'kr-t4', 'kr-t5', 'kr-t6'];
const ZH_LEVELS = ['zh-hsk1', 'zh-hsk2', 'zh-hsk3', 'zh-hsk4', 'zh-hsk5', 'zh-hsk6', 'zh-hsk7'];

// ============================================================================
// Text & Kana Helpers
// ============================================================================

function cleanStr(val) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function stripMarkdownBold(val) {
  return cleanStr(val).replace(/\*\*(.+?)\*\*/g, '$1');
}

function flattenTextField(val, separator = ' | ') {
  if (typeof val === 'string') return cleanStr(val);
  if (Array.isArray(val)) {
    return val
      .map((item) => flattenTextField(item, '; '))
      .filter(Boolean)
      .join(separator);
  }
  if (val && typeof val === 'object') {
    return Object.values(val)
      .map((v) => flattenTextField(v, '; '))
      .filter(Boolean)
      .join(separator);
  }
  return '';
}

const KANA_DIGRAPHS = {
  きゃ: 'kya', きゅ: 'kyu', きょ: 'kyo',
  しゃ: 'sha', しゅ: 'shu', しょ: 'sho',
  ちゃ: 'cha', ちゅ: 'chu', ちょ: 'cho',
  にゃ: 'nya', にゅ: 'nyu', にょ: 'nyo',
  ひゃ: 'hya', ひゅ: 'hyu', ひょ: 'hyo',
  みゃ: 'mya', みゅ: 'myu', みょ: 'myo',
  りゃ: 'rya', りゅ: 'ryu', りょ: 'ryo',
  ぎゃ: 'gya', ぎゅ: 'gyu', ぎょ: 'gyo',
  じゃ: 'ja', じゅ: 'ju', じょ: 'jo',
  びゃ: 'bya', びゅ: 'byu', びょ: 'byo',
  ぴゃ: 'pya', ぴゅ: 'pyu', ぴょ: 'pyo',
  ふぁ: 'fa', ふぃ: 'fi', ふぇ: 'fe', ふぉ: 'fo',
  てぃ: 'ti', でぃ: 'di', うぃ: 'wi', うぇ: 'we', うぉ: 'wo',
};

const KANA_SINGLE = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', を: 'wo', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o',
  ゃ: 'ya', ゅ: 'yu', ょ: 'yo', ゔ: 'vu',
};

function toHiragana(str) {
  let out = '';
  for (const ch of str) {
    const code = ch.codePointAt(0);
    if (code >= 0x30a1 && code <= 0x30f6) {
      out += String.fromCodePoint(code - 0x60);
    } else {
      out += ch;
    }
  }
  return out;
}

function kanaToRomaji(kana) {
  const h = toHiragana(cleanStr(kana));
  let out = '';
  let i = 0;
  while (i < h.length) {
    const ch = h[i];
    if (ch === 'っ') {
      const next2 = h.slice(i + 1, i + 3);
      const next1 = h[i + 1];
      const nextRom = KANA_DIGRAPHS[next2] ?? KANA_SINGLE[next1] ?? '';
      if (nextRom) {
        out += nextRom.startsWith('ch') ? 't' : nextRom[0];
      }
      i += 1;
      continue;
    }
    if (ch === 'ー') {
      const last = out[out.length - 1];
      if (last && 'aeiou'.includes(last)) {
        out += last;
      }
      i += 1;
      continue;
    }
    const pair = h.slice(i, i + 2);
    if (KANA_DIGRAPHS[pair]) {
      out += KANA_DIGRAPHS[pair];
      i += 2;
      continue;
    }
    if (KANA_SINGLE[ch]) {
      out += KANA_SINGLE[ch];
    } else {
      out += ch;
    }
    i += 1;
  }
  return out.replace(/\s+/g, ' ').trim();
}

function isPureKanaAndPunct(str) {
  return /^[\u3040-\u309F\u30A0-\u30FF\u3000-\u303F〜～~・/／（）()\s\-]+$/.test(str);
}

// ============================================================================
// Japanese OpenJLPT Normalizer & Cloze Auto-Derivation
// ============================================================================

function extractPatternStems(pattern, readingKana = '') {
  const rawInputs = [pattern];
  if (readingKana) rawInputs.push(readingKana);

  const stems = new Set();

  for (const raw of rawInputs) {
    if (!raw) continue;
    const parts = raw.split(/[/／・,、|]+/);
    for (const part of parts) {
      const trimmed = part
        .replace(/^[〜～~…・\-\s+]+/, '')
        .replace(/[〜～~…・\-\s+]+$/, '')
        .trim();
      if (!trimmed) continue;

      // Variant 1: without optional parenthetical markers e.g. 〜(の)わりに -> わりに & のわりに
      const withoutParens = trimmed.replace(/[（(][^）)]*[）)]/g, '').trim();
      const unwrappedParens = trimmed.replace(/[（()）]/g, '').trim();

      for (const candidate of [unwrappedParens, withoutParens, trimmed]) {
        const cleaned = candidate
          .replace(/^[〜～~…・\-\s+]+/, '')
          .replace(/[〜～~…・\-\s+]+$/, '')
          .trim();
        if (!cleaned) continue;
        // Skip stems that still contain placeholders like A/B/N/V or internal tilde
        if (/[A-Za-z〜～~…]/.test(cleaned)) continue;
        stems.add(cleaned);

        // Also add hiragana equivalent if katakana present
        const hira = toHiragana(cleaned);
        if (hira !== cleaned) stems.add(hira);
      }
    }
  }

  return Array.from(stems).sort((a, b) => b.length - a.length);
}

export function deriveJapaneseCloze({ pattern, readingKana, formula, meaning, rawExamples }) {
  if (!Array.isArray(rawExamples) || rawExamples.length === 0) return undefined;

  const hint = formula && formula !== pattern ? formula : meaning || pattern;

  // Priority 1: Explicit markdown highlight **...** in OpenJLPT example
  for (const ex of rawExamples) {
    const rawSentence = ex.rawSentence || '';
    const match = /\*\*([^*]+?)\*\*/.exec(rawSentence);
    if (match) {
      const answer = cleanStr(match[1]);
      const cleanSentence = stripMarkdownBold(rawSentence);
      if (answer.length >= 1 && answer.length <= Math.max(12, cleanSentence.length * 0.65)) {
        const prompt = cleanStr(rawSentence.replace(/\*\*[^*]+?\*\*/, '___').replace(/\*\*(.+?)\*\*/g, '$1'));
        if (prompt.includes('___')) {
          return { prompt, answer, hint };
        }
      }
    }
  }

  // Priority 2: Match cleanest pattern stem inside example sentence
  const stems = extractPatternStems(pattern, readingKana);
  if (stems.length === 0) return undefined;

  for (const ex of rawExamples) {
    const sentence = ex.sentence;
    if (!sentence || sentence.length < 4) continue;

    for (const stem of stems) {
      // Avoid 1-char stems unless the pattern itself is a 1-char particle and stem is strictly inside the sentence
      if (stem.length < 2 && stems[0].length >= 2) continue;
      if (stem.length >= sentence.length * 0.65) continue;

      const idx = sentence.indexOf(stem);
      if (idx === -1) continue;

      // For 1-char particles, avoid replacing the very first character of the sentence
      if (stem.length === 1 && idx === 0) continue;

      const prompt = `${sentence.slice(0, idx)}___${sentence.slice(idx + stem.length)}`;
      if (prompt.includes('___')) {
        return {
          prompt,
          answer: stem,
          hint,
        };
      }
    }
  }

  return undefined;
}

function normalizeJpExample(rawEx) {
  if (!rawEx) return null;
  if (typeof rawEx === 'string') {
    const sentence = stripMarkdownBold(rawEx);
    return sentence ? { rawSentence: cleanStr(rawEx), sentence, translation: '' } : null;
  }
  const rawSentence = cleanStr(
    rawEx.ja ?? rawEx.japanese ?? rawEx.jp ?? rawEx.sentence ?? rawEx.text ?? '',
  );
  const sentence = stripMarkdownBold(rawSentence);
  const translation = cleanStr(
    rawEx.en ?? rawEx.english ?? rawEx.translation ?? rawEx.meaning ?? '',
  );
  const reading = cleanStr(
    rawEx.reading ?? rawEx.furigana ?? rawEx.kana ?? rawEx.romaji ?? '',
  );
  if (!sentence) return null;
  return {
    rawSentence,
    sentence,
    ...(reading ? { reading } : {}),
    translation,
  };
}

export function normalizeOpenJlptGrammarEntry(item, levelId, index) {
  if (!item || typeof item !== 'object') return null;

  const pattern = cleanStr(
    item.pattern ?? item.grammar ?? item.title ?? item.expression ?? item.point ?? '',
  );
  if (!pattern) return null;

  const rawMeaning = flattenTextField(
    item.meaning ?? item.meanings ?? item.english ?? item.translation ?? item.definition ?? '',
    '; ',
  );
  // Guarantee English letters in meaning
  if (!rawMeaning || !/[A-Za-z]/.test(rawMeaning)) return null;

  const rawKana = cleanStr(item.reading ?? item.kana ?? item.furigana ?? '');
  const rawRomaji = cleanStr(item.romaji ?? '');
  let reading = '';
  if (rawKana && rawRomaji) {
    reading = rawKana === pattern ? rawRomaji : `${rawKana} (${rawRomaji})`;
  } else if (rawKana) {
    const derived = isPureKanaAndPunct(rawKana) ? kanaToRomaji(rawKana.replace(/[〜～~]/g, '')) : '';
    reading = derived && derived !== rawKana ? `${rawKana} (${derived})` : rawKana;
  } else if (rawRomaji) {
    reading = rawRomaji;
  }

  const formula =
    flattenTextField(
      item.formation ?? item.connection ?? item.structure ?? item.formula ?? item.rule ?? '',
      ' | ',
    ) || pattern;

  const rawExplanation = flattenTextField(
    item.explanation ?? item.notes ?? item.description ?? item.detail ?? item.usage ?? '',
    ' ',
  );
  const tags = Array.isArray(item.tags) ? item.tags.map(cleanStr).filter(Boolean) : [];
  const levelLabel = levelId.replace('jp-', '').toUpperCase();
  const explanation =
    rawExplanation ||
    `JLPT ${levelLabel} grammar pattern meaning "${rawMeaning}". Formation: ${formula}.${
      tags.length > 0 ? ` Topics: ${tags.join(', ')}.` : ''
    }`;

  const rawExamplesList = Array.isArray(item.examples)
    ? item.examples
    : Array.isArray(item.sentences)
      ? item.sentences
      : [];
  const parsedExamples = rawExamplesList.map(normalizeJpExample).filter(Boolean);

  const cloze = deriveJapaneseCloze({
    pattern,
    readingKana: rawKana,
    formula,
    meaning: rawMeaning,
    rawExamples: parsedExamples,
  });

  const examples = parsedExamples.map(({ sentence, reading: exReading, translation }) => ({
    sentence,
    ...(exReading ? { reading: exReading } : {}),
    translation,
  }));

  const id = `${levelId}-g-${String(index + 1).padStart(3, '0')}`;
  return {
    id,
    pattern,
    ...(reading ? { reading } : {}),
    formula,
    meaning: rawMeaning,
    explanation,
    examples,
    ...(cloze ? { cloze } : {}),
  };
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'flash-card-grammar-builder/1.0' },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  return res.json();
}

function extractOpenJlptList(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === 'object') {
    for (const key of ['grammar', 'entries', 'items', 'data', 'points']) {
      if (Array.isArray(payload[key])) return payload[key];
    }
  }
  throw new Error('Unexpected OpenJLPT grammar JSON payload shape');
}

async function buildJapaneseGrammarPacks() {
  const packs = {};

  for (const lv of JP_LEVELS) {
    const levelId = `jp-${lv}`;
    const url = `https://raw.githubusercontent.com/evanclan/OpenJLPT/main/data/json/grammar/${lv}.json`;
    const payload = await fetchJson(url);
    const list = extractOpenJlptList(payload);

    const seenPatterns = new Set();
    const entries = [];
    for (const item of list) {
      const normalized = normalizeOpenJlptGrammarEntry(item, levelId, entries.length);
      if (!normalized) continue;
      const key = normalized.pattern.toLowerCase();
      if (seenPatterns.has(key)) continue;
      seenPatterns.add(key);
      entries.push(normalized);
    }

    if (entries.length === 0) {
      throw new Error(`Zero valid Japanese grammar entries normalized for ${levelId}`);
    }

    packs[levelId] = {
      levelId,
      languageId: 'jp',
      count: entries.length,
      entries,
    };
  }

  return packs;
}

// ============================================================================
// Curated EN / KR / ZH Validator & Normalizer
// ============================================================================

export function normalizeCuratedLevel(levelId, languageId, rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error(`Curated grammar list for ${levelId} is missing or empty`);
  }

  const requireReading = languageId === 'kr' || languageId === 'zh';
  const seenPatterns = new Set();

  const entries = rawItems.map((item, idx) => {
    const id = `${levelId}-g-${String(idx + 1).padStart(3, '0')}`;
    const pattern = cleanStr(item.pattern);
    const reading = cleanStr(item.reading);
    const formula = cleanStr(item.formula);
    const meaning = cleanStr(item.meaning);
    const explanation = cleanStr(item.explanation);

    if (!pattern) throw new Error(`${id}: missing pattern`);
    const pKey = pattern.toLowerCase();
    if (seenPatterns.has(pKey)) throw new Error(`${id}: duplicate pattern "${pattern}"`);
    seenPatterns.add(pKey);

    if (requireReading && !reading) {
      throw new Error(`${id} (${pattern}): missing reading`);
    }
    if (!formula) throw new Error(`${id} (${pattern}): missing formula`);
    if (!meaning || !/[A-Za-z]/.test(meaning)) {
      throw new Error(`${id} (${pattern}): meaning must include English text`);
    }
    if (!explanation) throw new Error(`${id} (${pattern}): missing explanation`);

    if (!Array.isArray(item.examples) || item.examples.length < 2) {
      throw new Error(`${id} (${pattern}): must include at least 2 examples`);
    }

    const examples = item.examples.map((ex, exIdx) => {
      const sentence = cleanStr(ex.sentence);
      const exReading = cleanStr(ex.reading);
      const translation = cleanStr(ex.translation);
      if (!sentence || !translation) {
        throw new Error(`${id} example #${exIdx + 1}: missing sentence or translation`);
      }
      if (requireReading && !exReading) {
        throw new Error(`${id} example #${exIdx + 1}: missing reading`);
      }
      return {
        sentence,
        ...(exReading ? { reading: exReading } : {}),
        translation,
      };
    });

    if (!item.cloze || typeof item.cloze !== 'object') {
      throw new Error(`${id} (${pattern}): missing cloze drill`);
    }
    const clozePrompt = cleanStr(item.cloze.prompt);
    const clozeAnswer = cleanStr(item.cloze.answer);
    const clozeHint = cleanStr(item.cloze.hint);
    if (!clozePrompt.includes('___')) {
      throw new Error(`${id} (${pattern}): cloze prompt must contain "___"`);
    }
    if (!clozeAnswer) {
      throw new Error(`${id} (${pattern}): cloze answer is empty`);
    }

    return {
      id,
      pattern,
      ...(reading ? { reading } : {}),
      formula,
      meaning,
      explanation,
      examples,
      cloze: {
        prompt: clozePrompt,
        answer: clozeAnswer,
        ...(clozeHint ? { hint: clozeHint } : {}),
      },
    };
  });

  return {
    levelId,
    languageId,
    count: entries.length,
    entries,
  };
}

function buildCuratedGrammarPacks() {
  const packs = {};

  for (const levelId of EN_LEVELS) {
    packs[levelId] = normalizeCuratedLevel(levelId, 'en', EN_GRAMMAR_CURRICULUM[levelId]);
  }
  for (const levelId of KR_LEVELS) {
    packs[levelId] = normalizeCuratedLevel(levelId, 'kr', KR_GRAMMAR_CURRICULUM[levelId]);
  }
  for (const levelId of ZH_LEVELS) {
    packs[levelId] = normalizeCuratedLevel(levelId, 'zh', ZH_GRAMMAR_CURRICULUM[levelId]);
  }

  return packs;
}

// ============================================================================
// Main Runner
// ============================================================================

async function main() {
  const curatedPacks = buildCuratedGrammarPacks();
  const jpPacks = await buildJapaneseGrammarPacks();

  const allPacks = {
    ...jpPacks,
    ...curatedPacks,
  };

  await fs.mkdir(OUT_DIR, { recursive: true });

  const orderedLevelIds = [
    ...JP_LEVELS.map((lv) => `jp-${lv}`),
    ...EN_LEVELS,
    ...KR_LEVELS,
    ...ZH_LEVELS,
  ];

  const manifestLevels = {};
  let totalPoints = 0;

  for (const levelId of orderedLevelIds) {
    const pack = allPacks[levelId];
    if (!pack) {
      throw new Error(`Missing built grammar pack for level ${levelId}`);
    }

    const filePath = path.join(OUT_DIR, `${levelId}.json`);
    await fs.writeFile(filePath, `${JSON.stringify(pack, null, 2)}\n`, 'utf8');

    manifestLevels[levelId] = {
      languageId: pack.languageId,
      count: pack.count,
      file: `packs/grammar/${levelId}.json`,
    };
    totalPoints += pack.count;
  }

  const manifest = {
    grammarVersion: GRAMMAR_VERSION,
    generatedAt: new Date().toISOString(),
    totalPoints,
    levels: manifestLevels,
  };

  const manifestPath = path.join(OUT_DIR, 'manifest.json');
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  const jpTotal = JP_LEVELS.reduce((sum, lv) => sum + allPacks[`jp-${lv}`].count, 0);
  const enTotal = EN_LEVELS.reduce((sum, id) => sum + allPacks[id].count, 0);
  const krTotal = KR_LEVELS.reduce((sum, id) => sum + allPacks[id].count, 0);
  const zhTotal = ZH_LEVELS.reduce((sum, id) => sum + allPacks[id].count, 0);

  console.log(
    `Built ${orderedLevelIds.length} grammar packs (${totalPoints} total points): JP=${jpTotal}, EN=${enTotal}, KR=${krTotal}, ZH=${zhTotal}`,
  );
}

const isDirectRun =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  main().catch((err) => {
    console.error('[build-grammar-packs] Failed:', err);
    process.exitCode = 1;
  });
}
