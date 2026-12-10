import { useEffect, useId, useMemo, useState, type FormEvent } from 'react';
import { Drawer } from '@/components/Drawer';
import {
  IconAlertCircle,
  IconCheck,
  IconDownload,
  IconMoon,
  IconPlus,
  IconSliders,
  IconSun,
  IconVolume,
} from '@/components/Icons';
import {
  MAX_WORDS_PER_DAY_PACK,
  MIN_WORDS_PER_DAY_PACK,
  clampWordsPerDayPack,
} from '@/domain/dayPack';
import type {
  Language,
  Level,
  StudyDirection,
  ThemeName,
  UserSettings,
} from '@/domain/types';
import { useAudioTts } from '@/hooks/useAudioTts';

export interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  settings: UserSettings;
  languages: Language[];
  onUpdateSettings: (patch: Partial<Omit<UserSettings, 'id'>>) => Promise<void>;
  onUpdateLanguageVoice: (languageId: string, voiceURI: string | undefined) => Promise<void>;
  onAddCustomLanguage: (language: Language, levels: Level[]) => Promise<void>;
  onOpenBackup: () => void;
}

const MIN_NEW_PER_DAY = 1;
const MAX_NEW_PER_DAY = 50;
const MIN_REVIEWS_PER_DAY = 5;
const MAX_REVIEWS_PER_DAY = 200;
const BACKUP_WARNING_DAYS = 7;

const SAMPLE_PHRASES_BY_PREFIX: Record<string, string> = {
  ja: 'こんにちは、毎日十個の単語を覚えましょう。',
  en: 'Consistent daily practice builds lasting vocabulary.',
  ko: '안녕하세요, 매일 열 개의 단어를 꾸준히 연습해 보세요.',
  zh: '你好，今天我们来学习中文。',
  de: 'Übung macht den Meister. Jeden Tag zehn neue Wörter.',
  fr: 'Bonjour, pratiquons dix nouveaux mots chaque jour.',
  es: 'Hola, practiquemos diez palabras nuevas cada día.',
  it: 'Ciao, impariamo dieci nuove parole ogni giorno.',
  pt: 'Olá, vamos praticar dez palavras novas hoje.',
  vi: 'Xin chào, hãy luyện tập mười từ mới mỗi ngày.',
  ru: 'Привет, давайте учить десять новых слов каждый день.',
  th: 'สวัสดีครับ มาทบทวนคำศัพท์วันละสิบคำกันเถอะ',
};

function clampInt(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, Math.round(value)));
}

function getLangPrefix(ttsLang: string): string {
  const normalized = ttsLang.trim().toLowerCase();
  const dashIdx = normalized.indexOf('-');
  return dashIdx >= 0 ? normalized.slice(0, dashIdx) : normalized;
}

function getSamplePhrase(language: Language): string {
  const prefix = getLangPrefix(language.ttsLang);
  const codeKey = language.code.trim().toLowerCase();
  return (
    SAMPLE_PHRASES_BY_PREFIX[prefix] ??
    SAMPLE_PHRASES_BY_PREFIX[codeKey] ??
    language.nativeName ??
    language.name
  );
}

function slugifyId(input: string, fallback: string): string {
  const slug = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || fallback;
}

function parseLevelCodes(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(',')) {
    const cleaned = part.trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
  }
  return result;
}

function formatBackupTimestamp(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleString();
  }
}

export function SettingsDrawer({
  open,
  onClose,
  settings,
  languages,
  onUpdateSettings,
  onUpdateLanguageVoice,
  onAddCustomLanguage,
  onOpenBackup,
}: SettingsDrawerProps) {
  const idPrefix = useId();
  const { isSupported: ttsSupported, isSpeaking, voices, speak, stop } = useAudioTts();

  // Local numeric input drafts (null = mirror persisted settings value directly)
  const [wordsPerDayDraft, setWordsPerDayDraft] = useState<string | null>(null);
  const [maxNewDraft, setMaxNewDraft] = useState<string | null>(null);
  const [maxReviewsDraft, setMaxReviewsDraft] = useState<string | null>(null);

  // TTS Voice picker state
  const [showAllVoices, setShowAllVoices] = useState(false);
  const [testingLanguageId, setTestingLanguageId] = useState<string | null>(null);

  // Reference timestamp for backup age calculation (refreshed asynchronously when drawer opens)
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Custom Language form state
  const [customCode, setCustomCode] = useState('');
  const [customName, setCustomName] = useState('');
  const [customNativeName, setCustomNativeName] = useState('');
  const [customTtsLang, setCustomTtsLang] = useState('');
  const [customLevelSystem, setCustomLevelSystem] = useState('');
  const [customLevelsInput, setCustomLevelsInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isAddingLanguage, setIsAddingLanguage] = useState(false);

  // Stop speech synthesis when drawer closes; refresh clock when opened
  useEffect(() => {
    if (!open) {
      stop();
      return;
    }
    const timer = window.setTimeout(() => {
      setNowMs(Date.now());
    }, 0);
    return () => {
      window.clearTimeout(timer);
    };
  }, [open, stop]);

  const activeTestingLanguageId = open && isSpeaking ? testingLanguageId : null;

  const parsedCustomLevels = useMemo(
    () => parseLevelCodes(customLevelsInput),
    [customLevelsInput],
  );

  const backupStatus = useMemo(() => {
    if (!settings.lastBackupAt) {
      return {
        isWarning: true,
        formattedDate: null as string | null,
        daysAgo: null as number | null,
      };
    }
    const diffMs = Math.max(0, nowMs - settings.lastBackupAt);
    const daysAgo = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    return {
      isWarning: daysAgo >= BACKUP_WARNING_DAYS,
      formattedDate: formatBackupTimestamp(settings.lastBackupAt),
      daysAgo,
    };
  }, [nowMs, settings.lastBackupAt]);

  function handleDrawerClose() {
    stop();
    setTestingLanguageId(null);
    onClose();
  }

  function handleThemeChange(theme: ThemeName) {
    if (settings.theme === theme) return;
    void onUpdateSettings({ theme });
  }

  function commitWordsPerDay(rawValue: number) {
    const clamped = clampWordsPerDayPack(rawValue);
    setWordsPerDayDraft(null);
    if (clamped !== settings.wordsPerDayPack) {
      void onUpdateSettings({ wordsPerDayPack: clamped });
    }
  }

  function commitMaxNew(rawValue: number) {
    const clamped = clampInt(rawValue, MIN_NEW_PER_DAY, MAX_NEW_PER_DAY, settings.maxNewPerDay);
    setMaxNewDraft(null);
    if (clamped !== settings.maxNewPerDay) {
      void onUpdateSettings({ maxNewPerDay: clamped });
    }
  }

  function commitMaxReviews(rawValue: number) {
    const clamped = clampInt(
      rawValue,
      MIN_REVIEWS_PER_DAY,
      MAX_REVIEWS_PER_DAY,
      settings.maxReviewsPerDay,
    );
    setMaxReviewsDraft(null);
    if (clamped !== settings.maxReviewsPerDay) {
      void onUpdateSettings({ maxReviewsPerDay: clamped });
    }
  }

  function handleDirectionChange(studyDirection: StudyDirection) {
    if (settings.studyDirection === studyDirection) return;
    void onUpdateSettings({ studyDirection });
  }

  function handleTestVoice(language: Language) {
    if (activeTestingLanguageId === language.id) {
      stop();
      setTestingLanguageId(null);
      return;
    }
    setTestingLanguageId(language.id);
    speak(getSamplePhrase(language), language.ttsLang, {
      rate: 1,
      voiceURI: language.preferredVoiceURI,
    });
  }

  async function handleCustomLanguageSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const code = customCode.trim().toUpperCase();
    const name = customName.trim();
    const nativeName = customNativeName.trim();
    const ttsLang = customTtsLang.trim();
    const levelSystem = customLevelSystem.trim();
    const levelCodes = parseLevelCodes(customLevelsInput);

    if (!/^[A-Z]{2,4}$/.test(code)) {
      setFormError('รหัสภาษา (ISO Code) ต้องเป็นตัวอักษรภาษาอังกฤษ 2–4 ตัว เช่น ZH, DE, FR');
      return;
    }

    if (languages.some((lang) => lang.code.toUpperCase() === code)) {
      setFormError(`มีรหัสภาษา "${code}" อยู่ในระบบแล้ว กรุณาใช้รหัสอื่น`);
      return;
    }

    if (!name) {
      setFormError('กรุณาระบุชื่อภาษา (เช่น Chinese, German)');
      return;
    }

    if (!nativeName) {
      setFormError('กรุณาระบุชื่อภาษาท้องถิ่น (เช่น 中文, Deutsch)');
      return;
    }

    if (!/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/.test(ttsLang)) {
      setFormError('รูปแบบ TTS Locale ไม่ถูกต้อง กรุณาระบุเช่น zh-CN, de-DE, fr-FR');
      return;
    }

    if (!levelSystem) {
      setFormError('กรุณาระบุชื่อระบบระดับภาษา (เช่น HSK 1–6, CEFR A1–B2)');
      return;
    }

    if (levelCodes.length === 0) {
      setFormError('กรุณาระบุอย่างน้อย 1 ระดับ คั่นด้วยเครื่องหมายจุลภาค (เช่น HSK 1, HSK 2)');
      return;
    }

    const baseLanguageId = slugifyId(code, `lang-${Date.now().toString(36)}`);
    const languageId = languages.some((lang) => lang.id === baseLanguageId)
      ? `${baseLanguageId}-${Date.now().toString(36)}`
      : baseLanguageId;

    const nextOrder =
      languages.reduce((maxOrder, lang) => Math.max(maxOrder, lang.order), -1) + 1;

    const newLanguage: Language = {
      id: languageId,
      code,
      name,
      nativeName,
      levelSystem,
      ttsLang,
      order: nextOrder,
    };

    const usedLevelIds = new Set<string>();
    const newLevels: Level[] = levelCodes.map((levelCode, idx) => {
      const baseLevelId = `${languageId}-${slugifyId(levelCode, `lv-${idx + 1}`)}`;
      const uniqueLevelId = usedLevelIds.has(baseLevelId)
        ? `${baseLevelId}-${idx + 1}`
        : baseLevelId;
      usedLevelIds.add(uniqueLevelId);

      return {
        id: uniqueLevelId,
        languageId,
        code: levelCode,
        label: levelCode,
        subtitle: `${levelSystem} · ${levelCode}`,
        order: idx,
      };
    });

    setIsAddingLanguage(true);
    try {
      await onAddCustomLanguage(newLanguage, newLevels);
      setCustomCode('');
      setCustomName('');
      setCustomNativeName('');
      setCustomTtsLang('');
      setCustomLevelSystem('');
      setCustomLevelsInput('');
      setFormSuccess(
        `เพิ่มภาษา ${newLanguage.code} (${newLanguage.name}) พร้อม ${newLevels.length} ระดับเรียบร้อยแล้ว`,
      );
    } catch (error) {
      setFormError(
        error instanceof Error
          ? `ไม่สามารถเพิ่มภาษาได้: ${error.message}`
          : 'ไม่สามารถเพิ่มภาษาได้ กรุณาลองใหม่อีกครั้ง',
      );
    } finally {
      setIsAddingLanguage(false);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={handleDrawerClose}
      title="ตั้งค่า (Settings)"
      subtitle="ธีมหน้าจอ · คิวรายวัน · เสียงอ่าน TTS · ภาษาเพิ่มเติม · สำรองข้อมูล"
      widthClassName="w-full max-w-xl"
    >
      <div className="space-y-8 pb-4">
        {/* Section 1: Appearance */}
        <section aria-labelledby={`${idPrefix}-appearance-heading`} className="space-y-3">
          <div className="flex items-center gap-2">
            {settings.theme === 'mono-dark' ? (
              <IconMoon className="h-4 w-4 text-[var(--accent-primary)]" />
            ) : (
              <IconSun className="h-4 w-4 text-[var(--accent-primary)]" />
            )}
            <h3
              id={`${idPrefix}-appearance-heading`}
              className="text-sm font-semibold text-[var(--ink-primary)]"
            >
              ธีมหน้าจอ (Appearance)
            </h3>
          </div>

          <div
            role="radiogroup"
            aria-labelledby={`${idPrefix}-appearance-heading`}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {/* Kanso Paper (Light) */}
            <button
              type="button"
              role="radio"
              aria-checked={settings.theme === 'kanso-light'}
              onClick={() => handleThemeChange('kanso-light')}
              className={`tactile-press flex flex-col gap-3 rounded-[var(--radius-md)] border p-3.5 text-left transition-colors ${
                settings.theme === 'kanso-light'
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {/* Static color preview swatch representing Kanso Paper */}
              <div
                aria-hidden="true"
                className="flex h-14 w-full flex-col justify-between rounded-[var(--radius-sm)] border p-2.5"
                style={{
                  backgroundColor: '#FAF9F5',
                  borderColor: '#DEDCD1',
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="inline-block h-2 w-12 rounded-full"
                    style={{ backgroundColor: '#141413' }}
                  />
                  <span
                    className="inline-block h-2.5 w-6 rounded-full"
                    style={{ backgroundColor: '#2A5C46' }}
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-1.5 w-16 rounded-full"
                    style={{ backgroundColor: '#C2C0B6' }}
                  />
                  <span
                    className="inline-block h-1.5 w-8 rounded-full"
                    style={{ backgroundColor: '#DEDCD1' }}
                  />
                </div>
              </div>

              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-primary)]">
                    <IconSun className="h-3.5 w-3.5 text-[var(--ink-secondary)]" />
                    <span>Kanso Paper</span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    สว่าง · โทนกระดาษอ่านสบายตา
                  </p>
                </div>
                {settings.theme === 'kanso-light' && (
                  <span
                    aria-label="กำลังใช้งาน"
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-white"
                  >
                    <IconCheck className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
            </button>

            {/* Mono Studio (Dark) */}
            <button
              type="button"
              role="radio"
              aria-checked={settings.theme === 'mono-dark'}
              onClick={() => handleThemeChange('mono-dark')}
              className={`tactile-press flex flex-col gap-3 rounded-[var(--radius-md)] border p-3.5 text-left transition-colors ${
                settings.theme === 'mono-dark'
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {/* Static color preview swatch representing Mono Studio */}
              <div
                aria-hidden="true"
                className="flex h-14 w-full flex-col justify-between rounded-[var(--radius-sm)] border p-2.5"
                style={{
                  backgroundColor: '#0B0C0E',
                  borderColor: '#23252A',
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="inline-block h-2 w-12 rounded-full"
                    style={{ backgroundColor: '#F7F8F8' }}
                  />
                  <span
                    className="inline-block h-2.5 w-6 rounded-full"
                    style={{ backgroundColor: '#5E6AD2' }}
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-1.5 w-16 rounded-full"
                    style={{ backgroundColor: '#34343A' }}
                  />
                  <span
                    className="inline-block h-1.5 w-8 rounded-full"
                    style={{ backgroundColor: '#23252A' }}
                  />
                </div>
              </div>

              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-primary)]">
                    <IconMoon className="h-3.5 w-3.5 text-[var(--ink-secondary)]" />
                    <span>Mono Studio</span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    มืด · ลดแสงจ้าตอนกลางคืน
                  </p>
                </div>
                {settings.theme === 'mono-dark' && (
                  <span
                    aria-label="กำลังใช้งาน"
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-white"
                  >
                    <IconCheck className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
            </button>
          </div>
        </section>

        <hr className="border-t border-[var(--border-hairline)]" />

        {/* Section 2: Study & Daily Caps */}
        <section aria-labelledby={`${idPrefix}-study-heading`} className="space-y-4">
          <div className="flex items-center gap-2">
            <IconSliders className="h-4 w-4 text-[var(--accent-primary)]" />
            <h3
              id={`${idPrefix}-study-heading`}
              className="text-sm font-semibold text-[var(--ink-primary)]"
            >
              การเรียน &amp; Daily Caps
            </h3>
          </div>

          <div className="space-y-4">
            {/* Words per Day Pack */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor={`${idPrefix}-words-per-day-num`}
                  className="text-sm font-medium text-[var(--ink-primary)]"
                >
                  จำนวนคำต่อ Day Pack (Words per Day Pack)
                </label>
                <span className="tabular-nums text-xs font-medium text-[var(--ink-secondary)]">
                  {MIN_WORDS_PER_DAY_PACK}–{MAX_WORDS_PER_DAY_PACK} คำ
                </span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  id={`${idPrefix}-words-per-day-range`}
                  type="range"
                  min={MIN_WORDS_PER_DAY_PACK}
                  max={MAX_WORDS_PER_DAY_PACK}
                  step={1}
                  aria-label="จำนวนคำต่อ Day Pack"
                  value={settings.wordsPerDayPack}
                  onChange={(e) => commitWordsPerDay(Number(e.target.value))}
                  className="h-1.5 flex-1 cursor-pointer accent-[var(--accent-primary)]"
                />
                <input
                  id={`${idPrefix}-words-per-day-num`}
                  type="number"
                  min={MIN_WORDS_PER_DAY_PACK}
                  max={MAX_WORDS_PER_DAY_PACK}
                  value={wordsPerDayDraft ?? String(settings.wordsPerDayPack)}
                  onChange={(e) => {
                    const nextStr = e.target.value;
                    setWordsPerDayDraft(nextStr);
                    const parsed = Number(nextStr);
                    if (
                      nextStr.trim() !== '' &&
                      Number.isFinite(parsed) &&
                      parsed >= MIN_WORDS_PER_DAY_PACK &&
                      parsed <= MAX_WORDS_PER_DAY_PACK
                    ) {
                      void onUpdateSettings({ wordsPerDayPack: clampWordsPerDayPack(parsed) });
                    }
                  }}
                  onBlur={() =>
                    commitWordsPerDay(Number(wordsPerDayDraft ?? settings.wordsPerDayPack))
                  }
                  className="tabular-nums w-20 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-center text-sm text-[var(--ink-primary)]"
                />
              </div>
              <p className="text-xs text-[var(--ink-secondary)]">
                ใช้แบ่งชุดคำศัพท์ใหม่ที่นำเข้าอัตโนมัติ (ค่าเริ่มต้น 10 คำ/Day ไม่ซ้ำข้ามชุด)
              </p>
            </div>

            {/* Max New Cards per Day */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor={`${idPrefix}-max-new-num`}
                  className="text-sm font-medium text-[var(--ink-primary)]"
                >
                  คำใหม่สูงสุดต่อวัน (Max New Cards / Day)
                </label>
                <span className="tabular-nums text-xs font-medium text-[var(--ink-secondary)]">
                  {MIN_NEW_PER_DAY}–{MAX_NEW_PER_DAY} คำ
                </span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  id={`${idPrefix}-max-new-range`}
                  type="range"
                  min={MIN_NEW_PER_DAY}
                  max={MAX_NEW_PER_DAY}
                  step={1}
                  aria-label="คำใหม่สูงสุดต่อวัน"
                  value={settings.maxNewPerDay}
                  onChange={(e) => commitMaxNew(Number(e.target.value))}
                  className="h-1.5 flex-1 cursor-pointer accent-[var(--accent-primary)]"
                />
                <input
                  id={`${idPrefix}-max-new-num`}
                  type="number"
                  min={MIN_NEW_PER_DAY}
                  max={MAX_NEW_PER_DAY}
                  value={maxNewDraft ?? String(settings.maxNewPerDay)}
                  onChange={(e) => {
                    const nextStr = e.target.value;
                    setMaxNewDraft(nextStr);
                    const parsed = Number(nextStr);
                    if (
                      nextStr.trim() !== '' &&
                      Number.isFinite(parsed) &&
                      parsed >= MIN_NEW_PER_DAY &&
                      parsed <= MAX_NEW_PER_DAY
                    ) {
                      void onUpdateSettings({ maxNewPerDay: Math.round(parsed) });
                    }
                  }}
                  onBlur={() => commitMaxNew(Number(maxNewDraft ?? settings.maxNewPerDay))}
                  className="tabular-nums w-20 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-center text-sm text-[var(--ink-primary)]"
                />
              </div>
              <p className="text-xs text-[var(--ink-secondary)]">
                จำนวนคำใหม่ที่ดึงเข้าคิว Daily Routine ในแต่ละวัน (ค่าเริ่มต้น 10 คำ)
              </p>
            </div>

            {/* Max Reviews per Day */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor={`${idPrefix}-max-reviews-num`}
                  className="text-sm font-medium text-[var(--ink-primary)]"
                >
                  เพดานคำทบทวนต่อวัน (Max Reviews / Day)
                </label>
                <span className="tabular-nums text-xs font-medium text-[var(--ink-secondary)]">
                  {MIN_REVIEWS_PER_DAY}–{MAX_REVIEWS_PER_DAY} คำ
                </span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  id={`${idPrefix}-max-reviews-range`}
                  type="range"
                  min={MIN_REVIEWS_PER_DAY}
                  max={MAX_REVIEWS_PER_DAY}
                  step={5}
                  aria-label="เพดานคำทบทวนต่อวัน"
                  value={settings.maxReviewsPerDay}
                  onChange={(e) => commitMaxReviews(Number(e.target.value))}
                  className="h-1.5 flex-1 cursor-pointer accent-[var(--accent-primary)]"
                />
                <input
                  id={`${idPrefix}-max-reviews-num`}
                  type="number"
                  min={MIN_REVIEWS_PER_DAY}
                  max={MAX_REVIEWS_PER_DAY}
                  value={maxReviewsDraft ?? String(settings.maxReviewsPerDay)}
                  onChange={(e) => {
                    const nextStr = e.target.value;
                    setMaxReviewsDraft(nextStr);
                    const parsed = Number(nextStr);
                    if (
                      nextStr.trim() !== '' &&
                      Number.isFinite(parsed) &&
                      parsed >= MIN_REVIEWS_PER_DAY &&
                      parsed <= MAX_REVIEWS_PER_DAY
                    ) {
                      void onUpdateSettings({ maxReviewsPerDay: Math.round(parsed) });
                    }
                  }}
                  onBlur={() =>
                    commitMaxReviews(Number(maxReviewsDraft ?? settings.maxReviewsPerDay))
                  }
                  className="tabular-nums w-20 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-center text-sm text-[var(--ink-primary)]"
                />
              </div>
              <p className="text-xs text-[var(--ink-secondary)]">
                คุมยอดทบทวน FSRS ต่อวันเพื่อป้องกันคำค้างสะสมจนล้น (ค่าเริ่มต้น 20 คำ)
              </p>
            </div>

            {/* Auto-play Audio on Flip */}
            <div className="flex items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-3.5 py-3">
              <div className="space-y-0.5">
                <span
                  id={`${idPrefix}-autoplay-label`}
                  className="block text-sm font-medium text-[var(--ink-primary)]"
                >
                  เล่นเสียงอ่านอัตโนมัติเมื่อพลิกการ์ด
                </span>
                <span className="block text-xs text-[var(--ink-secondary)]">
                  Auto-play Audio on Flip (อ่านออกเสียงทันทีเมื่อเปิดด้านเฉลย)
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoPlayAudio}
                aria-labelledby={`${idPrefix}-autoplay-label`}
                onClick={() => void onUpdateSettings({ autoPlayAudio: !settings.autoPlayAudio })}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                  settings.autoPlayAudio
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 rounded-full transition-transform ${
                    settings.autoPlayAudio
                      ? 'translate-x-5.5 bg-white'
                      : 'translate-x-1 bg-[var(--ink-secondary)]'
                  }`}
                />
              </button>
            </div>

            {/* Default Study Direction */}
            <div className="space-y-2">
              <span
                id={`${idPrefix}-direction-label`}
                className="block text-sm font-medium text-[var(--ink-primary)]"
              >
                ทิศทางการทบทวนเริ่มต้น (Default Study Direction)
              </span>
              <div
                role="radiogroup"
                aria-labelledby={`${idPrefix}-direction-label`}
                className="grid grid-cols-1 gap-2 sm:grid-cols-2"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={settings.studyDirection === 'word-first'}
                  onClick={() => handleDirectionChange('word-first')}
                  className={`tactile-press flex items-center justify-between rounded-[var(--radius-sm)] border px-3 py-2.5 text-left text-sm transition-colors ${
                    settings.studyDirection === 'word-first'
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] font-medium text-[var(--ink-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span>คำศัพท์ → ความหมาย</span>
                  {settings.studyDirection === 'word-first' && (
                    <IconCheck className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                  )}
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={settings.studyDirection === 'meaning-first'}
                  onClick={() => handleDirectionChange('meaning-first')}
                  className={`tactile-press flex items-center justify-between rounded-[var(--radius-sm)] border px-3 py-2.5 text-left text-sm transition-colors ${
                    settings.studyDirection === 'meaning-first'
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] font-medium text-[var(--ink-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span>ความหมาย → คำศัพท์</span>
                  {settings.studyDirection === 'meaning-first' && (
                    <IconCheck className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        <hr className="border-t border-[var(--border-hairline)]" />

        {/* Section 3: Per-Language TTS Voice Picker */}
        <section aria-labelledby={`${idPrefix}-tts-heading`} className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <IconVolume className="h-4 w-4 text-[var(--accent-primary)]" />
              <h3
                id={`${idPrefix}-tts-heading`}
                className="text-sm font-semibold text-[var(--ink-primary)]"
              >
                เสียงอ่าน TTS แยกตามภาษา (Voice Picker)
              </h3>
            </div>

            {ttsSupported && voices.length > 0 && (
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                <input
                  type="checkbox"
                  checked={showAllVoices}
                  onChange={(e) => setShowAllVoices(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-[var(--accent-primary)]"
                />
                <span>แสดงเสียงทั้งหมดในเครื่อง</span>
              </label>
            )}
          </div>

          {!ttsSupported ? (
            <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--status-hard-border)] bg-[var(--status-hard-bg)] p-3 text-xs text-[var(--status-hard-fg)]">
              <IconAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                เบราว์เซอร์นี้ไม่รองรับ Web Speech API (speechSynthesis) จึงไม่สามารถเล่นเสียงอ่าน
                TTS ได้
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {languages.map((language) => {
                const prefix = getLangPrefix(language.ttsLang);
                const matchingVoices = voices.filter(
                  (voice) => getLangPrefix(voice.lang) === prefix,
                );
                const usingFallbackAll = showAllVoices || matchingVoices.length === 0;
                const displayVoices = usingFallbackAll
                  ? [
                      ...matchingVoices,
                      ...voices.filter((voice) => getLangPrefix(voice.lang) !== prefix),
                    ]
                  : matchingVoices;

                const selectedURI = language.preferredVoiceURI ?? '';
                const hasMissingSavedVoice =
                  selectedURI !== '' &&
                  !displayVoices.some((voice) => voice.voiceURI === selectedURI);
                const isTestingThis = activeTestingLanguageId === language.id;

                return (
                  <div
                    key={language.id}
                    className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="inline-flex shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--ink-primary)]">
                          {language.code}
                        </span>
                        <span className="truncate text-sm font-medium text-[var(--ink-primary)]">
                          {language.name}
                        </span>
                        <span className="truncate text-xs text-[var(--ink-secondary)]">
                          {language.nativeName}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-[var(--ink-hint)]">
                        {language.ttsLang}
                      </span>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <select
                        aria-label={`เลือกเสียงอ่านสำหรับ ${language.name}`}
                        value={selectedURI}
                        onChange={(e) => {
                          const nextURI = e.target.value || undefined;
                          void onUpdateLanguageVoice(language.id, nextURI);
                        }}
                        className="min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs text-[var(--ink-primary)]"
                      >
                        <option value="">
                          ค่าเริ่มต้นของระบบ ({language.ttsLang})
                        </option>
                        {hasMissingSavedVoice && (
                          <option value={selectedURI}>
                            เสียงที่บันทึกไว้ ({selectedURI})
                          </option>
                        )}
                        {displayVoices.map((voice) => (
                          <option key={voice.voiceURI} value={voice.voiceURI}>
                            {voice.name} ({voice.lang})
                            {voice.localService ? ' · Offline' : ''}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleTestVoice(language)}
                        className={`tactile-press inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border px-3 py-2 text-xs font-medium transition-colors ${
                          isTestingThis
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]'
                        }`}
                      >
                        <IconVolume className="h-3.5 w-3.5" />
                        <span>{isTestingThis ? 'หยุดฟัง' : 'ทดลองฟัง'}</span>
                      </button>
                    </div>

                    {matchingVoices.length === 0 && voices.length > 0 && (
                      <p className="text-xs text-[var(--ink-hint)]">
                        ไม่พบเสียงที่ตรงกับ {language.ttsLang} ในเครื่อง — แสดงเสียงทั้งหมดให้เลือกแทน
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <hr className="border-t border-[var(--border-hairline)]" />

        {/* Section 4: Custom Language & Levels */}
        <section aria-labelledby={`${idPrefix}-custom-lang-heading`} className="space-y-3.5">
          <div className="flex items-center gap-2">
            <IconPlus className="h-4 w-4 text-[var(--accent-primary)]" />
            <h3
              id={`${idPrefix}-custom-lang-heading`}
              className="text-sm font-semibold text-[var(--ink-primary)]"
            >
              เพิ่มภาษาและระดับภาษาเอง (Custom Language &amp; Levels)
            </h3>
          </div>

          <form onSubmit={handleCustomLanguageSubmit} className="space-y-3" noValidate>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor={`${idPrefix}-lang-code`}
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  รหัสภาษา (ISO Code) *
                </label>
                <input
                  id={`${idPrefix}-lang-code`}
                  type="text"
                  maxLength={4}
                  placeholder="เช่น ZH, DE, FR"
                  value={customCode}
                  onChange={(e) => {
                    setCustomCode(e.target.value.toUpperCase());
                    if (formError) setFormError(null);
                  }}
                  className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-sm uppercase text-[var(--ink-primary)] placeholder:normal-case placeholder:text-[var(--ink-hint)]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`${idPrefix}-lang-tts`}
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  รหัสเสียงอ่าน (TTS Locale) *
                </label>
                <input
                  id={`${idPrefix}-lang-tts`}
                  type="text"
                  placeholder="เช่น zh-CN, de-DE, fr-FR"
                  value={customTtsLang}
                  onChange={(e) => {
                    setCustomTtsLang(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`${idPrefix}-lang-name`}
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  ชื่อภาษา (Name) *
                </label>
                <input
                  id={`${idPrefix}-lang-name`}
                  type="text"
                  placeholder="เช่น Chinese, German"
                  value={customName}
                  onChange={(e) => {
                    setCustomName(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`${idPrefix}-lang-native`}
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  ชื่อภาษาท้องถิ่น (Native Name) *
                </label>
                <input
                  id={`${idPrefix}-lang-native`}
                  type="text"
                  placeholder="เช่น 中文, Deutsch"
                  value={customNativeName}
                  onChange={(e) => {
                    setCustomNativeName(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`${idPrefix}-lang-system`}
                className="block text-xs font-medium text-[var(--ink-secondary)]"
              >
                ชื่อระบบระดับภาษา (Level System) *
              </label>
              <input
                id={`${idPrefix}-lang-system`}
                type="text"
                placeholder="เช่น HSK 1–6, Goethe A1–C1"
                value={customLevelSystem}
                onChange={(e) => {
                  setCustomLevelSystem(e.target.value);
                  if (formError) setFormError(null);
                }}
                className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={`${idPrefix}-lang-levels`}
                className="block text-xs font-medium text-[var(--ink-secondary)]"
              >
                รายการระดับภาษา (คั่นด้วยเครื่องหมายจุลภาค) *
              </label>
              <input
                id={`${idPrefix}-lang-levels`}
                type="text"
                placeholder="เช่น HSK 1, HSK 2, HSK 3"
                value={customLevelsInput}
                onChange={(e) => {
                  setCustomLevelsInput(e.target.value);
                  if (formError) setFormError(null);
                }}
                className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
              />
              {parsedCustomLevels.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="tabular-nums text-xs text-[var(--ink-hint)]">
                    จะสร้าง {parsedCustomLevels.length} ระดับ:
                  </span>
                  {parsedCustomLevels.map((lvl) => (
                    <span
                      key={lvl}
                      className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 text-xs text-[var(--ink-primary)]"
                    >
                      {lvl}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[var(--radius-sm)] border border-[var(--status-again-border)] bg-[var(--status-again-bg)] px-3 py-2 text-xs text-[var(--status-again-fg)]"
              >
                <IconAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-[var(--radius-sm)] border border-[var(--status-good-border)] bg-[var(--status-good-bg)] px-3 py-2 text-xs text-[var(--status-good-fg)]"
              >
                <IconCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isAddingLanguage}
              className="tactile-press inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-4 py-2 text-sm font-medium text-[var(--btn-primary-fg)] transition-colors hover:bg-[var(--btn-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <IconPlus className="h-4 w-4" />
              <span>{isAddingLanguage ? 'กำลังบันทึก...' : 'เพิ่มภาษาและระดับ'}</span>
            </button>
          </form>
        </section>

        <hr className="border-t border-[var(--border-hairline)]" />

        {/* Section 5: Backup & Data Portability */}
        <section aria-labelledby={`${idPrefix}-backup-heading`} className="space-y-3">
          <div className="flex items-center gap-2">
            <IconDownload className="h-4 w-4 text-[var(--accent-primary)]" />
            <h3
              id={`${idPrefix}-backup-heading`}
              className="text-sm font-semibold text-[var(--ink-primary)]"
            >
              สำรองข้อมูล (Backup &amp; Restore)
            </h3>
          </div>

          <div
            className={`flex items-start gap-2.5 rounded-[var(--radius-md)] border p-3.5 text-xs ${
              backupStatus.isWarning
                ? 'border-[var(--status-hard-border)] bg-[var(--status-hard-bg)] text-[var(--status-hard-fg)]'
                : 'border-[var(--status-good-border)] bg-[var(--status-good-bg)] text-[var(--status-good-fg)]'
            }`}
          >
            {backupStatus.isWarning ? (
              <IconAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <IconCheck className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <div className="space-y-1">
              {backupStatus.formattedDate ? (
                <>
                  <p className="font-medium">
                    สำรองข้อมูลล่าสุด:{' '}
                    <span className="tabular-nums">{backupStatus.formattedDate}</span>
                    {backupStatus.daysAgo !== null && backupStatus.daysAgo > 0 && (
                      <span className="tabular-nums"> ({backupStatus.daysAgo} วันที่แล้ว)</span>
                    )}
                  </p>
                  {backupStatus.isWarning ? (
                    <p>
                      ไม่ได้สำรองข้อมูลเกิน {BACKUP_WARNING_DAYS} วันแล้ว แนะนำให้ส่งออกไฟล์{' '}
                      <span className="font-mono">.json</span> เก็บไว้เพื่อความปลอดภัย
                    </p>
                  ) : (
                    <p>ข้อมูลทุกภาษา ประวัติ FSRS และการตั้งค่าอยู่ในเครื่องของคุณพร้อมย้ายได้ตลอดเวลา</p>
                  )}
                </>
              ) : (
                <>
                  <p className="font-medium">ยังไม่เคยสำรองข้อมูล</p>
                  <p>
                    ข้อมูลทั้งหมดเก็บแบบ Local-First ใน IndexedDB ของเบราว์เซอร์ แนะนำให้ส่งออกไฟล์{' '}
                    <span className="font-mono">.json</span> เก็บสำรองไว้เป็นระยะ
                  </p>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenBackup}
            className="tactile-press inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-hover)]"
          >
            <IconDownload className="h-4 w-4" />
            <span>เปิดหน้าต่างสำรอง/กู้คืน (.json)</span>
          </button>
        </section>
      </div>
    </Drawer>
  );
}
