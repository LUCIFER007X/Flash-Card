import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.resolve(import.meta.dirname, '..', 'public', 'packs');

// ============================================================================
// Text & Romanization Helpers
// ============================================================================

function cleanStr(val) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
}

// Revised Romanization of Korean (Hangul syllable decomposition)
const KR_INITIALS = [
  'g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h',
];
const KR_MEDIALS = [
  'a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i',
];
const KR_FINALS = [
  '', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't',
];

function romanizeKorean(text) {
  let out = '';
  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const idx = code - 0xac00;
      const initial = Math.floor(idx / 588);
      const medial = Math.floor((idx % 588) / 28);
      const final = idx % 28;
      out += `${KR_INITIALS[initial]}${KR_MEDIALS[medial]}${KR_FINALS[final]}`;
    } else {
      out += ch;
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

// Hiragana / Katakana -> Hepburn Romaji converter for Japanese entries missing romaji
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
  てぃ: 'ti', でぃ: 'di', ゔぁ: 'va', ゔぃ: 'vi', ゔぇ: 've', ゔぉ: 'vo',
  うぃ: 'wi', うぇ: 'we', うぉ: 'wo',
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

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(cell);
      if (row.some((c) => c.trim().length > 0)) {
        rows.push(row);
      }
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((c) => c.trim().length > 0)) {
      rows.push(row);
    }
  }
  return rows;
}

function normalizeJpPos(posList) {
  if (!Array.isArray(posList) || posList.length === 0) return '';
  const first = String(posList[0]).toLowerCase();
  if (first.startsWith('v')) return 'v.';
  if (first.startsWith('adj-i')) return 'i-adj.';
  if (first.startsWith('adj-na')) return 'na-adj.';
  if (first.startsWith('adj')) return 'adj.';
  if (first.startsWith('adv')) return 'adv.';
  if (first.startsWith('n')) return 'n.';
  if (first.startsWith('prt')) return 'part.';
  if (first.startsWith('conj')) return 'conj.';
  if (first.startsWith('int')) return 'interj.';
  if (first.startsWith('pn')) return 'pron.';
  if (first.startsWith('exp')) return 'expr.';
  return first.slice(0, 10);
}

function normalizeEnPos(raw) {
  const s = cleanStr(raw).toLowerCase();
  if (!s) return '';
  if (s.includes('noun')) return 'n.';
  if (s.includes('verb')) return 'v.';
  if (s.includes('adjective') || s === 'adj') return 'adj.';
  if (s.includes('adverb') || s === 'adv') return 'adv.';
  if (s.includes('preposition')) return 'prep.';
  if (s.includes('conjunction')) return 'conj.';
  if (s.includes('pronoun')) return 'pron.';
  if (s.includes('determiner') || s.includes('article')) return 'det.';
  if (s.includes('exclamation') || s.includes('interjection')) return 'interj.';
  if (s.includes('number') || s.includes('numeral')) return 'num.';
  if (s.includes('modal') || s.includes('auxiliary')) return 'aux.';
  return s.slice(0, 12);
}

function normalizeKrPos(raw) {
  const s = cleanStr(raw);
  if (!s) return '';
  if (s.includes('명사') || s.includes('의존')) return 'n.';
  if (s.includes('동사')) return 'v.';
  if (s.includes('형용사')) return 'adj.';
  if (s.includes('부사')) return 'adv.';
  if (s.includes('대명사')) return 'pron.';
  if (s.includes('감탄사')) return 'interj.';
  if (s.includes('표현') || s.includes('관용')) return 'expr.';
  if (s.includes('조사')) return 'part.';
  if (s.includes('접속')) return 'conj.';
  if (s.includes('수사')) return 'num.';
  if (s.includes('관형사')) return 'det.';
  return s.slice(0, 12);
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'flash-card-catalog-builder' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function fetchText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'flash-card-catalog-builder' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

function dedupeByWord(entries) {
  const seen = new Set();
  const out = [];
  for (const item of entries) {
    const key = item[0].toLowerCase().trim();
    if (!key || !item[3]) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

// ============================================================================
// 1. Japanese: OpenJLPT (JMdict + Tatoeba) + open-anki-jlpt-decks (Tanos)
// ============================================================================

async function buildJapanesePacks() {
  const levels = ['n5', 'n4', 'n3', 'n2', 'n1'];
  const result = {};
  const globalSeen = new Set();

  for (const lv of levels) {
    const [openJlpt, ankiCsv] = await Promise.all([
      fetchJson(`https://raw.githubusercontent.com/evanclan/OpenJLPT/main/data/json/vocab/${lv}.json`),
      fetchText(`https://raw.githubusercontent.com/jamsinclair/open-anki-jlpt-decks/main/src/${lv}.csv`),
    ]);

    const tuples = [];

    // Primary: OpenJLPT (rich Tatoeba examples + JMdict POS + romaji)
    for (const item of openJlpt) {
      const word = cleanStr(item.word || item.reading);
      const meaningList = Array.isArray(item.meanings)
        ? item.meanings.slice(0, 3).map(cleanStr).filter(Boolean)
        : [];
      const meaning = meaningList.join('; ');
      if (!word || !meaning) continue;
      if (globalSeen.has(word)) continue;
      globalSeen.add(word);

      const kana = cleanStr(item.reading);
      const romaji = cleanStr(item.romaji) || (kana ? kanaToRomaji(kana) : '');
      const reading =
        kana && romaji
          ? kana === word
            ? romaji
            : `${kana} (${romaji})`
          : kana || romaji;

      const pos = normalizeJpPos(item.pos);
      const firstEx = Array.isArray(item.examples) && item.examples.length > 0 ? item.examples[0] : null;
      const example = firstEx ? cleanStr(firstEx.ja) : '';
      const exampleTrans = firstEx ? cleanStr(firstEx.en) : '';

      tuples.push([word, reading, pos, meaning, example, exampleTrans]);
    }

    // Secondary: open-anki-jlpt-decks (Tanos/Jonathan Waller complete list)
    const ankiRows = parseCsvRows(ankiCsv);
    for (let i = 1; i < ankiRows.length; i += 1) {
      const cols = ankiRows[i];
      const expr = cleanStr(cols[0]);
      const kana = cleanStr(cols[1]);
      const meaning = cleanStr(cols[2]);
      const word = expr || kana;
      if (!word || !meaning) continue;
      if (globalSeen.has(word)) continue;
      globalSeen.add(word);

      const romaji = kana ? kanaToRomaji(kana) : kanaToRomaji(word);
      const reading =
        kana && romaji
          ? kana === word
            ? romaji
            : `${kana} (${romaji})`
          : kana || romaji;

      tuples.push([word, reading, '', meaning, '', '']);
    }

    result[`jp-${lv}`] = { languageId: 'jp', entries: dedupeByWord(tuples) };
  }

  return result;
}

// ============================================================================
// 2. English: Oxford 5000 + CEFR-J 1.5 (A1–B2) + Octanove (C1) + WordNet + IPA
// ============================================================================

async function loadEnglishIpaMap() {
  const txt = await fetchText(
    'https://raw.githubusercontent.com/open-dict-data/ipa-dict/master/data/en_US.txt',
  );
  const map = new Map();
  for (const line of txt.split(/\r?\n/)) {
    if (!line) continue;
    const tab = line.indexOf('\t');
    if (tab <= 0) continue;
    const word = line.slice(0, tab).trim().toLowerCase();
    const firstIpa = line.slice(tab + 1).split(',')[0].trim();
    if (word && firstIpa && !map.has(word)) {
      map.set(word, firstIpa);
    }
  }
  return map;
}

async function loadEnglishWordNetDict() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const dict = new Map();

  // Fetch A-Z JSON dictionary files in batches of 6
  for (let i = 0; i < letters.length; i += 6) {
    const batch = letters.slice(i, i + 6);
    const results = await Promise.all(
      batch.map((ch) =>
        fetchJson(
          `https://raw.githubusercontent.com/winterdl/oxford-5000-vocabulary-audio-definition/main/tusharlock10-Dictionary/D${ch}.json`,
        ),
      ),
    );
    for (const obj of results) {
      for (const [key, val] of Object.entries(obj)) {
        if (!val || !val.MEANINGS) continue;
        const lower = key.toLowerCase().trim();
        const senses = Object.values(val.MEANINGS).filter(
          (s) => Array.isArray(s) && typeof s[1] === 'string' && s[1].trim().length > 0,
        );
        if (senses.length > 0) {
          dict.set(lower, senses);
        }
      }
    }
  }
  return dict;
}

function pickBestWordNetSense(senses, targetPos) {
  if (!senses || senses.length === 0) return null;
  const posLower = targetPos.toLowerCase();
  const matched = senses.find((s) => {
    const sp = String(s[0] ?? '').toLowerCase();
    if (posLower === 'n.' && sp === 'noun') return true;
    if (posLower === 'v.' && sp === 'verb') return true;
    if (posLower === 'adj.' && sp === 'adjective') return true;
    if (posLower === 'adv.' && sp === 'adverb') return true;
    return false;
  });
  const chosen = matched ?? senses[0];
  const def = cleanStr(chosen[1]);
  const examples = Array.isArray(chosen[3]) ? chosen[3] : [];
  const example = examples.length > 0 ? cleanStr(examples[0]) : '';
  return { definition: def, example, pos: normalizeEnPos(chosen[0]) };
}

async function buildEnglishPacks() {
  const [oxRaw, cefrjCsv, octCsv, ipaMap, wnDict] = await Promise.all([
    fetchJson(
      'https://raw.githubusercontent.com/winterdl/oxford-5000-vocabulary-audio-definition/main/data/oxford_5000.json',
    ),
    fetchText(
      'https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/cefrj-vocabulary-profile-1.5.csv',
    ),
    fetchText(
      'https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/octanove-vocabulary-profile-c1c2-1.0.csv',
    ),
    loadEnglishIpaMap(),
    loadEnglishWordNetDict(),
  ]);

  const buckets = {
    'en-a1': [],
    'en-a2': [],
    'en-b1': [],
    'en-b2': [],
    'en-c1': [],
  };

  const globalSeen = new Set();

  // 1. Primary: Oxford 5000 (highest quality learner definitions + IPA + examples)
  const oxItems = Array.isArray(oxRaw) ? oxRaw : Object.values(oxRaw);
  const cefrOrder = { a1: 1, a2: 2, b1: 3, b2: 4, c1: 5 };
  oxItems.sort((a, b) => {
    const la = cefrOrder[String(a.cefr ?? '').toLowerCase()] ?? 99;
    const lb = cefrOrder[String(b.cefr ?? '').toLowerCase()] ?? 99;
    if (la !== lb) return la - lb;
    return String(a.word ?? '').localeCompare(String(b.word ?? ''));
  });

  for (const item of oxItems) {
    const cefr = cleanStr(item.cefr).toLowerCase();
    const levelId = `en-${cefr}`;
    if (!(levelId in buckets)) continue;

    const word = cleanStr(item.word);
    const meaning = cleanStr(item.definition);
    if (!word || !meaning) continue;
    const key = word.toLowerCase();
    if (globalSeen.has(key)) continue;
    globalSeen.add(key);

    const reading = cleanStr(item.phon_n_am || item.phon_br) || ipaMap.get(key) || '';
    const pos = normalizeEnPos(item.type);
    const example = cleanStr(item.example);

    buckets[levelId].push([word, reading, pos, meaning, example, '']);
  }

  // 2. Secondary: CEFR-J 1.5 (A1–B2) + Octanove (C1)
  const profileRows = [
    ...parseCsvRows(cefrjCsv).slice(1),
    ...parseCsvRows(octCsv).slice(1),
  ];

  // Sort by CEFR level A1 -> C1 so lower level wins when deduplicating
  profileRows.sort((a, b) => {
    const la = cefrOrder[cleanStr(a[2]).toLowerCase()] ?? 99;
    const lb = cefrOrder[cleanStr(b[2]).toLowerCase()] ?? 99;
    if (la !== lb) return la - lb;
    return cleanStr(a[0]).localeCompare(cleanStr(b[0]));
  });

  for (const cols of profileRows) {
    const rawHeadword = cleanStr(cols[0]);
    const rawPos = cleanStr(cols[1]);
    const cefr = cleanStr(cols[2]).toLowerCase();
    const levelId = `en-${cefr}`;
    if (!(levelId in buckets)) continue;
    if (!rawHeadword) continue;

    // Normalize headwords like "colour/color" or "a.m./A.M."
    const word = rawHeadword.split('/')[0].trim();
    if (!word || word.length > 48) continue;
    const key = word.toLowerCase();
    if (globalSeen.has(key)) continue;

    const pos = normalizeEnPos(rawPos);
    const senses = wnDict.get(key) ?? wnDict.get(key.replace(/-/g, ' '));
    const best = pickBestWordNetSense(senses, pos);
    if (!best || !best.definition) continue;

    globalSeen.add(key);
    const reading = ipaMap.get(key) || '';
    buckets[levelId].push([word, reading, pos || best.pos, best.definition, best.example, '']);
  }

  const result = {};
  for (const [levelId, entries] of Object.entries(buckets)) {
    result[levelId] = { languageId: 'en', entries: dedupeByWord(entries) };
  }
  return result;
}

// ============================================================================
// 3. Korean: Open Yonsei (Lv.1–6) + Official NIKL/TOPIK 7,498 + kengdic (EN)
// ============================================================================

async function loadKengdicMap() {
  const txt = await fetchText(
    'https://raw.githubusercontent.com/garfieldnate/kengdic/master/kengdic.tsv',
  );
  const map = new Map();
  const lines = txt.split(/\r?\n/);
  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line) continue;
    const cols = line.split('\t');
    const surface = cleanStr(cols[1]);
    const gloss = cleanStr(cols[3]);
    if (!surface || !gloss || !/[A-Za-z]/.test(gloss)) continue;
    // Prefer concise primary dictionary glosses
    const existing = map.get(surface);
    if (!existing) {
      map.set(surface, [gloss]);
    } else if (existing.length < 3 && !existing.includes(gloss)) {
      existing.push(gloss);
    }
  }
  return map;
}

function assignKoreanLevelFromNikl(niklLevel, topikLevel, rank) {
  if (topikLevel === '초급') {
    if (niklLevel === 'A' || (rank > 0 && rank <= 1600)) return 'kr-t1';
    return 'kr-t2';
  }
  if (topikLevel === '중급') {
    if (niklLevel === 'A') return 'kr-t2';
    if (niklLevel === 'B' && rank > 0 && rank <= 3600) return 'kr-t3';
    return 'kr-t4';
  }
  if (topikLevel === '고급') {
    if (rank > 0 && rank <= 5500) return 'kr-t5';
    return 'kr-t6';
  }
  // Fallback using official NIKL grade A / B / C
  if (niklLevel === 'A') return rank > 0 && rank <= 1200 ? 'kr-t1' : 'kr-t2';
  if (niklLevel === 'B') return rank > 0 && rank <= 3500 ? 'kr-t3' : 'kr-t4';
  if (niklLevel === 'C') return rank > 0 && rank <= 5600 ? 'kr-t5' : 'kr-t6';
  return 'kr-t6';
}

async function buildKoreanPacks() {
  const buckets = {
    'kr-t1': [],
    'kr-t2': [],
    'kr-t3': [],
    'kr-t4': [],
    'kr-t5': [],
    'kr-t6': [],
  };
  const globalSeen = new Set();

  // 1. Primary: Open Yonsei Lv.1–6 (4,056 curated words strictly graded Lv.1–6)
  const yonseiVolumes = await Promise.all(
    [1, 2, 3, 4, 5, 6].map((vol) =>
      fetchJson(
        `https://raw.githubusercontent.com/Amulopapa67/open-yonsei-korean-vocabulary/main/data/json/vol-0${vol}.json`,
      ),
    ),
  );

  yonseiVolumes.forEach((raw, idx) => {
    const levelId = `kr-t${idx + 1}`;
    const rows = Array.isArray(raw.rows) ? raw.rows : [];
    for (const row of rows) {
      const word = cleanStr(row.korean);
      let meaning = cleanStr(row.english);
      if (meaning === '20') meaning = 'twenty (20)';
      if (meaning === '50') meaning = 'fifty (50)';
      if (!word || !meaning || !/[A-Za-z]/.test(meaning)) continue;
      if (globalSeen.has(word)) continue;
      globalSeen.add(word);

      const rom = romanizeKorean(word);
      const pron = cleanStr(row.pronunciation);
      const reading = pron && pron !== word ? `${pron} (${rom})` : rom;
      const pos = normalizeKrPos(row.pos);

      buckets[levelId].push([word, reading, pos, meaning, '', '']);
    }
  });

  // 2. Secondary: Official NIKL + TOPIK combined list (7,498 entries) + kengdic English glosses
  const [niklTsv, kengdic] = await Promise.all([
    fetchText(
      'https://raw.githubusercontent.com/julienshim/combined_korean_vocabulary_list/master/results.tsv',
    ),
    loadKengdicMap(),
  ]);

  const niklLines = niklTsv.split(/\r?\n/);
  for (let i = 1; i < niklLines.length; i += 1) {
    const line = niklLines[i];
    if (!line) continue;
    const cols = line.split('\t');
    const rank = Number.parseInt(cleanStr(cols[0]), 10) || 0;
    const rawWord = cleanStr(cols[1]);
    const rawPos = cleanStr(cols[2]);
    const niklLevel = cleanStr(cols[5]);
    const topikLevel = cleanStr(cols[6]);

    // Skip bound affixes like "-가13" or "가-"
    if (!rawWord || rawWord.startsWith('-') || rawWord.endsWith('-')) continue;
    // Strip NIKL homograph numeric suffix e.g. "가격03" -> "가격"
    const word = rawWord.replace(/\d+$/g, '').trim();
    if (!word || globalSeen.has(word)) continue;
    // Ensure Hangul word
    if (!/[\uAC00-\uD7A3]/.test(word)) continue;

    const glosses = kengdic.get(word);
    if (!glosses || glosses.length === 0) continue;

    const meaning = glosses.join('; ');
    const levelId = assignKoreanLevelFromNikl(niklLevel, topikLevel, rank);
    const reading = romanizeKorean(word);
    const pos = normalizeKrPos(rawPos);

    globalSeen.add(word);
    buckets[levelId].push([word, reading, pos, meaning, '', '']);
  }

  const result = {};
  for (const [levelId, entries] of Object.entries(buckets)) {
    result[levelId] = { languageId: 'kr', entries: dedupeByWord(entries) };
  }
  return result;
}

// ============================================================================
// Main Pipeline
// ============================================================================

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  console.log('1/3 Fetching Japanese JLPT N5–N1 (OpenJLPT + open-anki-jlpt-decks)...');
  const jpPacks = await buildJapanesePacks();

  console.log('2/3 Fetching English CEFR A1–C1 (Oxford 5000 + CEFR-J 1.5 + Octanove + WordNet + IPA)...');
  const enPacks = await buildEnglishPacks();

  console.log('3/3 Fetching Korean TOPIK Lv.1–6 (Open Yonsei + Official NIKL/TOPIK + kengdic EN)...');
  const krPacks = await buildKoreanPacks();

  const allPacks = { ...jpPacks, ...enPacks, ...krPacks };
  const manifestLevels = {};
  let totalWords = 0;

  for (const [levelId, pack] of Object.entries(allPacks)) {
    const fileName = `${levelId}.json`;
    const payload = {
      levelId,
      languageId: pack.languageId,
      count: pack.entries.length,
      entries: pack.entries,
    };
    await fs.writeFile(path.join(OUT_DIR, fileName), JSON.stringify(payload), 'utf8');
    manifestLevels[levelId] = {
      languageId: pack.languageId,
      count: pack.entries.length,
      file: `packs/${fileName}`,
    };
    totalWords += pack.entries.length;
    console.log(`  ✓ ${levelId}: ${pack.entries.length} words`);
  }

  const manifest = {
    catalogVersion: 3,
    generatedAt: new Date().toISOString(),
    totalWords,
    sources: [
      {
        languageId: 'jp',
        name: 'OpenJLPT (JMdict / Tatoeba) + Open Anki JLPT Decks (Tanos)',
        url: 'https://github.com/evanclan/OpenJLPT',
        license: 'CC-BY-SA-4.0 / MIT',
      },
      {
        languageId: 'en',
        name: 'Oxford 3000/5000 + CEFR-J 1.5 + Octanove C1 + WordNet + IPA-Dict',
        url: 'https://github.com/openlanguageprofiles/olp-en-cefrj',
        license: 'CC-BY-SA-4.0 / Open Educational',
      },
      {
        languageId: 'kr',
        name: 'Open Yonsei Lv.1–6 + Official NIKL/TOPIK Combined List + kengdic (EN)',
        url: 'https://github.com/julienshim/combined_korean_vocabulary_list',
        license: 'MIT / Open Source',
      },
    ],
    levels: manifestLevels,
  };

  await fs.writeFile(
    path.join(OUT_DIR, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8',
  );

  console.log(`\nDone! Catalog v3 total words written: ${totalWords} across ${Object.keys(allPacks).length} levels.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
