import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.resolve(import.meta.dirname, '..', 'public', 'packs');

// Revised Romanization of Korean (algorithmic Hangul syllable decomposition)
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

function cleanStr(val) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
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
  if (s.includes('adjective')) return 'adj.';
  if (s.includes('adverb')) return 'adv.';
  if (s.includes('preposition')) return 'prep.';
  if (s.includes('conjunction')) return 'conj.';
  if (s.includes('pronoun')) return 'pron.';
  if (s.includes('determiner') || s.includes('article')) return 'det.';
  if (s.includes('exclamation') || s.includes('interjection')) return 'interj.';
  if (s.includes('number')) return 'num.';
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
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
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

async function buildJapanesePacks() {
  const levels = ['n5', 'n4', 'n3', 'n2', 'n1'];
  const result = {};
  const globalSeen = new Set();

  for (const lv of levels) {
    const url = `https://raw.githubusercontent.com/evanclan/OpenJLPT/main/data/json/vocab/${lv}.json`;
    const raw = await fetchJson(url);
    const tuples = [];

    for (const item of raw) {
      const word = cleanStr(item.word || item.reading);
      const meaningList = Array.isArray(item.meanings) ? item.meanings.slice(0, 3).map(cleanStr).filter(Boolean) : [];
      const meaning = meaningList.join('; ');
      if (!word || !meaning) continue;
      if (globalSeen.has(word)) continue;
      globalSeen.add(word);

      const kana = cleanStr(item.reading);
      const romaji = cleanStr(item.romaji);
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

    result[`jp-${lv}`] = { languageId: 'jp', entries: dedupeByWord(tuples) };
  }

  return result;
}

async function buildEnglishPacks() {
  const url =
    'https://raw.githubusercontent.com/winterdl/oxford-5000-vocabulary-audio-definition/main/data/oxford_5000.json';
  const raw = await fetchJson(url);
  const items = Array.isArray(raw) ? raw : Object.values(raw);

  const buckets = {
    'en-a1': [],
    'en-a2': [],
    'en-b1': [],
    'en-b2': [],
    'en-c1': [],
  };

  // Sort by CEFR order so lower-level occurrence wins if a word appears with multiple POS
  const cefrOrder = { a1: 1, a2: 2, b1: 3, b2: 4, c1: 5 };
  items.sort((a, b) => {
    const la = cefrOrder[String(a.cefr ?? '').toLowerCase()] ?? 99;
    const lb = cefrOrder[String(b.cefr ?? '').toLowerCase()] ?? 99;
    if (la !== lb) return la - lb;
    return String(a.word ?? '').localeCompare(String(b.word ?? ''));
  });

  const seenWordPerLevel = new Map();

  for (const item of items) {
    const cefr = cleanStr(item.cefr).toLowerCase();
    const levelId = `en-${cefr}`;
    if (!(levelId in buckets)) continue;

    const word = cleanStr(item.word);
    const meaning = cleanStr(item.definition);
    if (!word || !meaning) continue;

    const pos = normalizeEnPos(item.type);
    const dedupeKey = `${word.toLowerCase()}|${pos}`;
    if (seenWordPerLevel.has(dedupeKey)) continue;
    seenWordPerLevel.set(dedupeKey, levelId);

    const reading = cleanStr(item.phon_n_am || item.phon_br);
    const example = cleanStr(item.example);

    buckets[levelId].push([word, reading, pos, meaning, example, '']);
  }

  const result = {};
  for (const [levelId, entries] of Object.entries(buckets)) {
    result[levelId] = { languageId: 'en', entries: dedupeByWord(entries) };
  }
  return result;
}

async function buildKoreanPacks() {
  const result = {};
  const globalSeen = new Set();

  for (let vol = 1; vol <= 6; vol += 1) {
    const url = `https://raw.githubusercontent.com/Amulopapa67/open-yonsei-korean-vocabulary/main/data/json/vol-0${vol}.json`;
    const raw = await fetchJson(url);
    const rows = Array.isArray(raw.rows) ? raw.rows : [];
    const tuples = [];

    for (const row of rows) {
      const word = cleanStr(row.korean);
      const meaning = cleanStr(row.english);
      if (!word || !meaning) continue;
      if (globalSeen.has(word)) continue;
      globalSeen.add(word);

      const rom = romanizeKorean(word);
      const pron = cleanStr(row.pronunciation);
      const reading = pron && pron !== word ? `${pron} (${rom})` : rom;
      const pos = normalizeKrPos(row.pos);

      tuples.push([word, reading, pos, meaning, '', '']);
    }

    result[`kr-t${vol}`] = { languageId: 'kr', entries: dedupeByWord(tuples) };
  }

  return result;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  console.log('Fetching Japanese JLPT N5–N1 (OpenJLPT)...');
  const jpPacks = await buildJapanesePacks();

  console.log('Fetching English CEFR A1–C1 (Oxford 5000)...');
  const enPacks = await buildEnglishPacks();

  console.log('Fetching Korean TOPIK Lv.1–6 (Open Yonsei / NIKL)...');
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
    catalogVersion: 2,
    generatedAt: new Date().toISOString(),
    totalWords,
    sources: [
      {
        languageId: 'jp',
        name: 'OpenJLPT (JMdict / Tatoeba)',
        url: 'https://github.com/evanclan/OpenJLPT',
        license: 'CC-BY-SA-4.0',
      },
      {
        languageId: 'en',
        name: 'Oxford 3000 & 5000 CEFR Wordlist',
        url: 'https://github.com/winterdl/oxford-5000-vocabulary-audio-definition',
        license: 'Open Educational Reference',
      },
      {
        languageId: 'kr',
        name: 'Open Yonsei Korean Vocabulary (Lv.1–6 / NIKL)',
        url: 'https://github.com/Amulopapa67/open-yonsei-korean-vocabulary',
        license: 'Open Source',
      },
    ],
    levels: manifestLevels,
  };

  await fs.writeFile(
    path.join(OUT_DIR, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8',
  );

  console.log(`\nDone! Total catalog words written: ${totalWords} across ${Object.keys(allPacks).length} levels.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
