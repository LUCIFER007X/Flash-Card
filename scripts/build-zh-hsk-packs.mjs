import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.resolve(import.meta.dirname, '..', 'public', 'packs');
const MANIFEST_PATH = path.join(OUT_DIR, 'manifest.json');
const HSK_DATA_URL =
  'https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/complete.min.json';

const HSK_LEVEL_ORDER = [
  'zh-hsk1',
  'zh-hsk2',
  'zh-hsk3',
  'zh-hsk4',
  'zh-hsk5',
  'zh-hsk6',
  'zh-hsk7',
];

const LEVEL_TAG_TO_ID = new Map([
  ['new-1', 'zh-hsk1'],
  ['n1', 'zh-hsk1'],
  ['new-2', 'zh-hsk2'],
  ['n2', 'zh-hsk2'],
  ['new-3', 'zh-hsk3'],
  ['n3', 'zh-hsk3'],
  ['new-4', 'zh-hsk4'],
  ['n4', 'zh-hsk4'],
  ['new-5', 'zh-hsk5'],
  ['n5', 'zh-hsk5'],
  ['new-6', 'zh-hsk6'],
  ['n6', 'zh-hsk6'],
  ['new-7', 'zh-hsk7'],
  ['new-7+', 'zh-hsk7'],
  ['new-7-9', 'zh-hsk7'],
  ['new-8', 'zh-hsk7'],
  ['new-9', 'zh-hsk7'],
  ['n7', 'zh-hsk7'],
  ['n7+', 'zh-hsk7'],
  ['n7-9', 'zh-hsk7'],
  ['n8', 'zh-hsk7'],
  ['n9', 'zh-hsk7'],
]);

function cleanStr(val) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function mapSingleZhPos(rawTag) {
  const s = cleanStr(rawTag).toLowerCase();
  if (!s) return '';

  // PKU / HanLP / SUBTLEX-CH tagset + full English POS fallbacks
  if (
    s === 'n' ||
    s === 'nr' ||
    s === 'ns' ||
    s === 'nt' ||
    s === 'nz' ||
    s === 'ng' ||
    s === 'nl' ||
    s === 'nrt' ||
    s === 'nrfg' ||
    s === 's' ||
    s === 't' ||
    s === 'tg' ||
    s === 'f' ||
    s === 'noun'
  ) {
    return 'n.';
  }
  if (
    s === 'v' ||
    s === 'vd' ||
    s === 'vn' ||
    s === 'vg' ||
    s === 'vf' ||
    s === 'vx' ||
    s === 'vi' ||
    s === 'vl' ||
    s === 'vshi' ||
    s === 'vyou' ||
    s === 'verb'
  ) {
    return 'v.';
  }
  if (
    s === 'a' ||
    s === 'ad' ||
    s === 'an' ||
    s === 'ag' ||
    s === 'al' ||
    s === 'b' ||
    s === 'z' ||
    s === 'adj' ||
    s === 'adjective'
  ) {
    return 'adj.';
  }
  if (s === 'd' || s === 'dg' || s === 'dl' || s === 'adv' || s === 'adverb') {
    return 'adv.';
  }
  if (
    s === 'r' ||
    s === 'rg' ||
    s === 'rr' ||
    s === 'rz' ||
    s === 'rzt' ||
    s === 'rzs' ||
    s === 'rzv' ||
    s === 'ry' ||
    s === 'ryt' ||
    s === 'rys' ||
    s === 'ryv' ||
    s === 'pron' ||
    s === 'pronoun'
  ) {
    return 'pron.';
  }
  if (s === 'p' || s === 'pba' || s === 'pbei' || s === 'prep' || s === 'preposition') {
    return 'prep.';
  }
  if (s === 'c' || s === 'cc' || s === 'conj' || s === 'conjunction') {
    return 'conj.';
  }
  if (
    s === 'u' ||
    s === 'ug' ||
    s === 'ud' ||
    s === 'uj' ||
    s === 'ul' ||
    s === 'uz' ||
    s === 'uv' ||
    s === 'us' ||
    s === 'uyy' ||
    s === 'udh' ||
    s === 'uls' ||
    s === 'uzhi' ||
    s === 'ulian' ||
    s === 'y' ||
    s === 'yg' ||
    s === 'part' ||
    s === 'particle' ||
    s === 'auxiliary'
  ) {
    return 'part.';
  }
  if (s === 'm' || s === 'mq' || s === 'mg' || s === 'num' || s === 'numeral') {
    return 'num.';
  }
  if (
    s === 'q' ||
    s === 'qv' ||
    s === 'qt' ||
    s === 'qg' ||
    s === 'mw' ||
    s === 'measure' ||
    s === 'measure word' ||
    s === 'classifier'
  ) {
    return 'm.';
  }
  if (s === 'e' || s === 'o' || s === 'interj' || s === 'interjection' || s === 'onomatopoeia') {
    return 'interj.';
  }
  if (s === 'i' || s === 'l' || s === 'j' || s === 'idiom' || s === 'expr' || s === 'expression') {
    return 'expr.';
  }
  if (s === 'h' || s === 'k' || s === 'prefix' || s === 'suffix' || s === 'affix') {
    return 'affix';
  }
  if (s === 'w' || s === 'x') {
    return '';
  }

  return '';
}

function normalizeZhPos(posRaw) {
  const tags = Array.isArray(posRaw) ? posRaw : typeof posRaw === 'string' ? [posRaw] : [];
  for (const tag of tags) {
    const mapped = mapSingleZhPos(tag);
    if (mapped) return mapped;
  }
  return '';
}

function getLowestHsk3Level(levelRaw) {
  const tags = Array.isArray(levelRaw)
    ? levelRaw
    : typeof levelRaw === 'string'
      ? [levelRaw]
      : [];
  let bestIdx = Number.POSITIVE_INFINITY;
  for (const raw of tags) {
    const normalized = cleanStr(String(raw)).replace(/[–—]/g, '-').toLowerCase();
    const mapped = LEVEL_TAG_TO_ID.get(normalized);
    if (!mapped) continue;
    const idx = HSK_LEVEL_ORDER.indexOf(mapped);
    if (idx >= 0 && idx < bestIdx) {
      bestIdx = idx;
    }
  }
  return Number.isFinite(bestIdx) ? HSK_LEVEL_ORDER[bestIdx] : null;
}

function extractFormMeanings(form) {
  const rawList = Array.isArray(form?.meanings)
    ? form.meanings
    : Array.isArray(form?.m)
      ? form.m
      : [];
  const seen = new Set();
  const out = [];
  for (const raw of rawList) {
    const gloss = cleanStr(raw);
    if (!gloss || !/[A-Za-z]/.test(gloss)) continue;
    const key = gloss.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(gloss);
    if (out.length >= 3) break;
  }
  return out;
}

function extractFormPinyin(form) {
  const tr = form?.transcriptions ?? form?.i ?? null;
  if (tr && typeof tr === 'object') {
    const py = cleanStr(tr.pinyin ?? tr.y ?? tr.p ?? '');
    if (py) return py;
    const num = cleanStr(tr.numeric ?? tr.n ?? '');
    if (num) return num;
  }
  return cleanStr(form?.pinyin ?? form?.y ?? '');
}

function extractReadingAndMeaning(item) {
  const forms = Array.isArray(item?.forms)
    ? item.forms
    : Array.isArray(item?.f)
      ? item.f
      : [];

  if (forms.length === 0) {
    return { reading: '', meaning: '' };
  }

  let chosenForm = forms[0];
  let meanings = extractFormMeanings(chosenForm);

  // If forms[0] has no English glosses, fall back to the first form that does.
  if (meanings.length === 0) {
    for (let i = 1; i < forms.length; i += 1) {
      const candidateMeanings = extractFormMeanings(forms[i]);
      if (candidateMeanings.length > 0) {
        chosenForm = forms[i];
        meanings = candidateMeanings;
        break;
      }
    }
  }

  let reading = extractFormPinyin(chosenForm);
  if (!reading) {
    for (const form of forms) {
      reading = extractFormPinyin(form);
      if (reading) break;
    }
  }

  return {
    reading,
    meaning: meanings.join('; '),
  };
}

async function loadHskDataset() {
  const inputArgIdx = process.argv.indexOf('--input');
  const localPath =
    (inputArgIdx !== -1 ? process.argv[inputArgIdx + 1] : null) ??
    process.env.HSK_SOURCE_FILE ??
    null;

  if (localPath) {
    console.log(`Loading local HSK 3.0 dataset from ${localPath}...`);
    const raw = await fs.readFile(localPath, 'utf8');
    return JSON.parse(raw);
  }

  console.log(`Fetching HSK 3.0 dataset from ${HSK_DATA_URL}...`);
  const res = await fetch(HSK_DATA_URL, {
    headers: { 'User-Agent': 'flash-card-catalog-builder' },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${HSK_DATA_URL}`);
  }
  return res.json();
}

export function buildZhHskBuckets(dataset) {
  if (!Array.isArray(dataset) || dataset.length === 0) {
    throw new Error('HSK dataset is empty or not an array');
  }

  const rawBuckets = Object.fromEntries(HSK_LEVEL_ORDER.map((id) => [id, []]));
  let skippedNoHsk3Level = 0;
  let skippedNoEnglish = 0;
  let skippedEmptyWord = 0;

  for (const item of dataset) {
    if (!item || typeof item !== 'object') continue;
    const levelId = getLowestHsk3Level(item.level ?? item.l);
    if (!levelId) {
      skippedNoHsk3Level += 1;
      continue;
    }

    const word = cleanStr(item.simplified ?? item.s ?? item.w);
    if (!word) {
      skippedEmptyWord += 1;
      continue;
    }

    const { reading, meaning } = extractReadingAndMeaning(item);
    if (!meaning || !/[A-Za-z]/.test(meaning)) {
      skippedNoEnglish += 1;
      continue;
    }

    const pos = normalizeZhPos(item.pos ?? item.p);
    rawBuckets[levelId].push([word, reading, pos, meaning, '', '']);
  }

  // Deduplicate globally in strict order HSK 1 -> HSK 7-9 so lower level always wins.
  const globalSeen = new Set();
  const buckets = {};
  let dedupedCount = 0;

  for (const levelId of HSK_LEVEL_ORDER) {
    const entries = [];
    for (const tuple of rawBuckets[levelId]) {
      const word = tuple[0];
      if (globalSeen.has(word)) {
        dedupedCount += 1;
        continue;
      }
      globalSeen.add(word);
      entries.push(tuple);
    }
    buckets[levelId] = entries;
  }

  return {
    buckets,
    stats: {
      totalSourceRows: dataset.length,
      skippedNoHsk3Level,
      skippedNoEnglish,
      skippedEmptyWord,
      dedupedCount,
    },
  };
}

function validateBuckets(buckets, datasetSample) {
  const globalSeen = new Set();

  for (const levelId of HSK_LEVEL_ORDER) {
    const entries = buckets[levelId];
    if (!Array.isArray(entries) || entries.length === 0) {
      throw new Error(
        `Level ${levelId} produced 0 entries! Sample source item keys: ${JSON.stringify(
          datasetSample ? Object.keys(datasetSample) : null,
        )}`,
      );
    }

    for (let i = 0; i < entries.length; i += 1) {
      const tuple = entries[i];
      if (!Array.isArray(tuple) || tuple.length !== 6) {
        throw new Error(`Invalid tuple shape at ${levelId}[${i}]`);
      }
      const [word, reading, pos, meaning, example, exampleTrans] = tuple;
      if (
        typeof word !== 'string' ||
        typeof reading !== 'string' ||
        typeof pos !== 'string' ||
        typeof meaning !== 'string' ||
        typeof example !== 'string' ||
        typeof exampleTrans !== 'string'
      ) {
        throw new Error(`Non-string tuple value at ${levelId}[${i}]`);
      }
      if (!word) {
        throw new Error(`Empty word at ${levelId}[${i}]`);
      }
      if (!/[A-Za-z]/.test(meaning)) {
        throw new Error(`Non-English or empty meaning at ${levelId}[${i}] (${word}): "${meaning}"`);
      }
      if (globalSeen.has(word)) {
        throw new Error(`Duplicate word across levels at ${levelId}[${i}]: ${word}`);
      }
      globalSeen.add(word);
    }
  }
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  const dataset = await loadHskDataset();
  const { buckets, stats } = buildZhHskBuckets(dataset);
  validateBuckets(buckets, dataset[0]);

  let zhTotal = 0;
  const zhManifestLevels = {};

  for (const levelId of HSK_LEVEL_ORDER) {
    const entries = buckets[levelId];
    const fileName = `${levelId}.json`;
    const payload = {
      levelId,
      languageId: 'zh',
      count: entries.length,
      entries,
    };
    await fs.writeFile(path.join(OUT_DIR, fileName), JSON.stringify(payload), 'utf8');
    zhManifestLevels[levelId] = {
      languageId: 'zh',
      count: entries.length,
      file: `packs/${fileName}`,
    };
    zhTotal += entries.length;
    console.log(`  ✓ ${levelId}: ${entries.length} words`);
  }

  // Merge into existing public/packs/manifest.json without touching non-zh levels
  const existingManifest = JSON.parse(await fs.readFile(MANIFEST_PATH, 'utf8'));
  const existingSources = Array.isArray(existingManifest.sources) ? existingManifest.sources : [];
  const mergedSources = [
    ...existingSources.filter((src) => src && src.languageId !== 'zh'),
    {
      languageId: 'zh',
      name: 'Complete HSK 3.0 Vocabulary (Bands 1–9 / CC-CEDICT + SUBTLEX-CH)',
      url: 'https://github.com/drkameleon/complete-hsk-vocabulary',
      license: 'MIT / CC-BY-SA-4.0',
    },
  ];

  const mergedLevels = {
    ...(existingManifest.levels ?? {}),
    ...zhManifestLevels,
  };

  const totalWords = Object.values(mergedLevels).reduce(
    (sum, meta) => sum + (Number(meta?.count) || 0),
    0,
  );

  const updatedManifest = {
    ...existingManifest,
    catalogVersion: 4,
    generatedAt: new Date().toISOString(),
    totalWords,
    sources: mergedSources,
    levels: mergedLevels,
  };

  await fs.writeFile(MANIFEST_PATH, JSON.stringify(updatedManifest, null, 2), 'utf8');

  console.log(
    `\nDone! HSK 3.0 total: ${zhTotal} words across ${HSK_LEVEL_ORDER.length} levels (source rows: ${stats.totalSourceRows}, skipped old-only: ${stats.skippedNoHsk3Level}, skipped non-EN: ${stats.skippedNoEnglish}, deduped: ${stats.dedupedCount}).`,
  );
  console.log(
    `Updated manifest.json -> catalogVersion: ${updatedManifest.catalogVersion}, totalWords: ${updatedManifest.totalWords} across ${Object.keys(mergedLevels).length} levels.`,
  );
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename);

if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
