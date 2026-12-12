import { useEffect, useId, useMemo, useState, type FormEvent } from 'react';
import { AudioEqualizer } from '@/components/AudioEqualizer';
import { Drawer } from '@/components/Drawer';
import {
  IconAlertCircle,
  IconCheck,
  IconChevronDown,
  IconCloud,
  IconDownload,
  IconLogOut,
  IconMoon,
  IconPlus,
  IconRefresh,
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
import type { CloudSyncState } from '@/hooks/useAuth';
import { CLOUD_VOICE_URI, useAudioTts } from '@/hooks/useAudioTts';
import { useSlidingIndicator } from '@/hooks/useSlidingIndicator';

export interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  settings: UserSettings;
  languages: Language[];
  onUpdateSettings: (patch: Partial<Omit<UserSettings, 'id'>>) => Promise<void>;
  onUpdateLanguageVoice: (
    languageId: string,
    voiceURI: string | undefined,
  ) => Promise<void>;
  onAddCustomLanguage: (language: Language, levels: Level[]) => Promise<void>;
  onOpenBackup: () => void;
  userEmail?: string;
  syncState?: CloudSyncState;
  lastSyncedAt?: number | null;
  syncError?: string | null;
  onSyncNow?: () => void;
  onSignOut?: () => void;
}

type SettingsTab = 'appearance' | 'study' | 'audio' | 'data';

const SETTINGS_TAB_ORDER: Record<SettingsTab, number> = {
  appearance: 0,
  study: 1,
  audio: 2,
  data: 3,
};

const MIN_NEW_PER_DAY = 1;
const MAX_NEW_PER_DAY = 50;
const MIN_REVIEWS_PER_DAY = 5;
const MAX_REVIEWS_PER_DAY = 200;
interface ThemeOptionMeta {
  id: ThemeName;
  label: string;
  description: string;
  previewBg: string;
  sidebarBg: string;
  cardBg: string;
  borderColor: string;
  inkPrimary: string;
  inkMuted: string;
  accent: string;
  bars: readonly [string, string, string, string];
  isDark?: boolean;
}

const THEME_OPTIONS: readonly ThemeOptionMeta[] = [
  {
    id: 'kanso-light',
    label: 'โหมดสว่าง',
    description: 'โปร่งใส สะอาดตาในที่สว่าง',
    previewBg:
      'radial-gradient(85% 75% at 15% 10%, #DCEBFA 0%, transparent 65%), radial-gradient(80% 70% at 88% 88%, #EDE7DC 0%, transparent 68%), #F5F7FB',
    sidebarBg: 'rgba(255, 255, 255, 0.72)',
    cardBg: 'rgba(255, 255, 255, 0.88)',
    borderColor: 'rgba(28, 28, 30, 0.12)',
    inkPrimary: '#1C1C1E',
    inkMuted: '#5C616B',
    accent: '#007AFF',
    bars: ['#FCA5A5', '#FCD34D', '#007AFF', '#93C5FD'],
  },
  {
    id: 'mono-dark',
    label: 'โหมดมืด',
    description: 'ลดแสงจ้า โฟกัสสูงยามค่ำคืน',
    previewBg:
      'radial-gradient(85% 75% at 15% 10%, #0F1D36 0%, transparent 65%), radial-gradient(80% 70% at 88% 88%, #122B3B 0%, transparent 68%), #05070D',
    sidebarBg: 'rgba(18, 22, 32, 0.76)',
    cardBg: 'rgba(22, 25, 33, 0.84)',
    borderColor: 'rgba(255, 255, 255, 0.14)',
    inkPrimary: '#F5F5F7',
    inkMuted: '#8F97A8',
    accent: '#0A84FF',
    bars: [
      'rgba(255, 105, 97, 0.65)',
      'rgba(255, 214, 10, 0.65)',
      '#0A84FF',
      'rgba(100, 181, 255, 0.65)',
    ],
    isDark: true,
  },
  {
    id: 'apple-warm',
    label: 'โทนอุ่น',
    description: 'งาช้างละมุน ถนอมสายตาเวลาอ่านนาน',
    previewBg:
      'radial-gradient(85% 75% at 15% 10%, #F2D6C5 0%, transparent 65%), radial-gradient(80% 70% at 88% 88%, #E8DFCE 0%, transparent 68%), #FAF4EB',
    sidebarBg: 'rgba(255, 250, 243, 0.74)',
    cardBg: 'rgba(255, 252, 247, 0.90)',
    borderColor: 'rgba(58, 42, 30, 0.13)',
    inkPrimary: '#1F1A17',
    inkMuted: '#695D53',
    accent: '#C24B22',
    bars: ['#FCA5A5', '#FBBF24', '#C24B22', '#93C5FD'],
  },
  {
    id: 'apple-emerald',
    label: 'โทนเขียวสงบ',
    description: 'เขียวหม่นผ่อนคลาย ช่วยจดจ่อ',
    previewBg:
      'radial-gradient(85% 75% at 15% 10%, #D3E8DF 0%, transparent 65%), radial-gradient(80% 70% at 88% 88%, #E6ECE8 0%, transparent 68%), #F1F7F4',
    sidebarBg: 'rgba(248, 252, 250, 0.74)',
    cardBg: 'rgba(255, 255, 255, 0.88)',
    borderColor: 'rgba(15, 38, 34, 0.13)',
    inkPrimary: '#0F2622',
    inkMuted: '#4D6963',
    accent: '#0F766E',
    bars: ['#FCA5A5', '#FCD34D', '#0F766E', '#7DD3FC'],
  },
];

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

function clampInt(
  value: number,
  min: number,
  max: number,
  fallback: number,
): number {
  if (!Number.isFinite(value)) return fallback;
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

interface CapStepperRowProps {
  id: string;
  label: string;
  description: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unitLabel: string;
  onChange: (next: number) => void;
}

function CapStepperRow({
  id,
  label,
  description,
  value,
  min,
  max,
  step = 1,
  unitLabel,
  onChange,
}: CapStepperRowProps) {
  return (
    <div className="space-y-2.5 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <label
            htmlFor={id}
            className="block text-sm font-medium text-[var(--ink-primary)]"
          >
            {label}
          </label>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            {description}
          </p>
        </div>

        <div className="inline-flex shrink-0 items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5">
          <button
            type="button"
            disabled={value <= min}
            onClick={() => onChange(Math.max(min, value - step))}
            aria-label={`ลด ${label}`}
            className="tactile-press inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[5px] text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            −
          </button>
          <span className="min-w-[3.75rem] px-1.5 text-center text-xs font-semibold text-[var(--ink-primary)] tabular-nums">
            {value} {unitLabel}
          </span>
          <button
            type="button"
            disabled={value >= max}
            onClick={() => onChange(Math.min(max, value + step))}
            aria-label={`เพิ่ม ${label}`}
            className="tactile-press inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[5px] text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs text-[var(--ink-hint)] tabular-nums">{min}</span>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="studio-range flex-1"
        />
        <span className="text-xs text-[var(--ink-hint)] tabular-nums">{max}</span>
      </div>
    </div>
  );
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
  userEmail,
  syncState,
  lastSyncedAt,
  syncError,
  onSyncNow,
  onSignOut,
}: SettingsDrawerProps) {
  const idPrefix = useId();
  const {
    isSupported: ttsSupported,
    isSpeaking,
    voices,
    speak,
    stop,
  } = useAudioTts();

  const [activeTab, setActiveTab] = useState<SettingsTab>('appearance');
  const [tabDirection, setTabDirection] = useState<'view-enter' | 'view-slide-forward' | 'view-slide-backward'>('view-enter');
  const {
    setContainer: setSettingsTabContainer,
    indicatorStyle: settingsTabIndicatorStyle,
  } = useSlidingIndicator<SettingsTab>(activeTab);

  function handleSelectSettingsTab(nextTab: SettingsTab) {
    if (nextTab === activeTab) return;
    setTabDirection(
      SETTINGS_TAB_ORDER[nextTab] > SETTINGS_TAB_ORDER[activeTab]
        ? 'view-slide-forward'
        : 'view-slide-backward',
    );
    setActiveTab(nextTab);
  }
  const [showAllVoices, setShowAllVoices] = useState(false);
  const [testingLanguageId, setTestingLanguageId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [customFormOpen, setCustomFormOpen] = useState(false);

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

  useEffect(() => {
    if (!open) {
      stop();
      return;
    }
    const timer = window.setTimeout(() => {
      setNowMs(Date.now());
    }, 0);
    return () => window.clearTimeout(timer);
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
    const elapsedMs = Math.max(0, nowMs - settings.lastBackupAt);
    const daysAgo = Math.floor(elapsedMs / 86_400_000);
    return {
      isWarning: daysAgo >= BACKUP_WARNING_DAYS,
      formattedDate: formatBackupTimestamp(settings.lastBackupAt),
      daysAgo,
    };
  }, [settings.lastBackupAt, nowMs]);

  function handleDrawerClose() {
    stop();
    setTestingLanguageId(null);
    onClose();
  }

  function handleThemeChange(theme: ThemeName) {
    if (theme === settings.theme) return;
    void onUpdateSettings({ theme });
  }

  function handleDirectionChange(studyDirection: StudyDirection) {
    if (studyDirection === settings.studyDirection) return;
    void onUpdateSettings({ studyDirection });
  }

  function handleToggleAutoPlay() {
    void onUpdateSettings({ autoPlayAudio: !settings.autoPlayAudio });
  }

  const shaderEnabled = settings.shaderEnabled ?? true;

  function handleToggleShader() {
    void onUpdateSettings({ shaderEnabled: !shaderEnabled });
  }

  function handleTestVoice(language: Language) {
    if (!ttsSupported) return;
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
    const nativeName = customNativeName.trim() || name;
    const ttsLang = customTtsLang.trim();
    const levelSystem = customLevelSystem.trim() || 'Custom Levels';
    const levelCodes = parseLevelCodes(customLevelsInput);

    if (!/^[A-Z0-9]{2,5}$/.test(code)) {
      setFormError('กรุณากรอกรหัสภาษา ISO 2–5 ตัวอักษรภาษาอังกฤษ (เช่น DE, FR, ES)');
      return;
    }
    if (!name) {
      setFormError('กรุณากรอกชื่อภาษา (เช่น German, French)');
      return;
    }
    if (!ttsLang || !/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/.test(ttsLang)) {
      setFormError('กรุณากรอกรหัสภาษาเสียงอ่าน TTS ให้ถูกต้อง (เช่น de-DE, fr-FR)');
      return;
    }
    if (levelCodes.length === 0) {
      setFormError('กรุณาระบุอย่างน้อย 1 ระดับภาษา คั่นด้วยเครื่องหมายจุลภาค (เช่น A1, A2, B1)');
      return;
    }
    if (languages.some((lang) => lang.code.toUpperCase() === code)) {
      setFormError(`มีรหัสภาษา "${code}" อยู่ในระบบแล้ว`);
      return;
    }

    const baseId = slugifyId(code, `lang-${Date.now()}`);
    const languageId = languages.some((lang) => lang.id === baseId)
      ? `${baseId}-${Date.now().toString(36)}`
      : baseId;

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
      title="ตั้งค่า"
      subtitle="ปรับธีม เพดานรายวัน เสียงอ่าน และจัดการภาษาในเครื่อง"
      widthClassName="w-full max-w-[540px]"
    >
      <div className="flex flex-col gap-5 pb-4">
        {/* Segmented Category Tabs with GPU Sliding Pill Indicator */}
        <div
          ref={setSettingsTabContainer}
          role="tablist"
          aria-label="หมวดการตั้งค่า"
          className="relative grid grid-cols-4 gap-1 rounded-[12px] bg-[var(--bg-seg)] p-[3px]"
        >
          <span
            aria-hidden="true"
            className="tab-indicator"
            style={settingsTabIndicatorStyle}
          />
          {(
            [
              {
                id: 'appearance',
                label: 'รูปลักษณ์',
                mobileLabel: 'รูปลักษณ์',
                Icon: settings.theme === 'mono-dark' ? IconMoon : IconSun,
              },
              { id: 'study', label: 'การเรียน', mobileLabel: 'การเรียน', Icon: IconSliders },
              { id: 'audio', label: 'เสียงอ่าน', mobileLabel: 'เสียงอ่าน', Icon: IconVolume },
              {
                id: 'data',
                label: 'ภาษา & ข้อมูล',
                mobileLabel: 'ภาษา',
                Icon: IconDownload,
              },
            ] as const
          ).map(({ id, label, mobileLabel, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                data-tab-key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectSettingsTab(id)}
                className={`tactile-press relative z-10 flex cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-transparent px-2 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Icon size={14} className="hidden shrink-0 sm:inline-block" />
                {mobileLabel !== label ? (
                  <>
                    <span className="sm:hidden">{mobileLabel}</span>
                    <span className="hidden sm:inline">{label}</span>
                  </>
                ) : (
                  <span>{label}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Appearance */}
        {activeTab === 'appearance' && (
          <div key="tab-appearance" className={`${tabDirection} space-y-5`}>
            <section
              aria-labelledby={`${idPrefix}-appearance-heading`}
              className="space-y-3"
            >
              <div>
                <h3
                  id={`${idPrefix}-appearance-heading`}
                  className="text-sm font-semibold text-[var(--ink-primary)]"
                >
                  เลือกธีมหน้าจอ
                </h3>
                <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                  เลือกโทนสีที่สบายตาและเหมาะกับบรรยากาศการเรียนรู้ของคุณ
                </p>
              </div>

              <div
                role="radiogroup"
                aria-labelledby={`${idPrefix}-appearance-heading`}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {THEME_OPTIONS.map((option) => {
                  const selected = settings.theme === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleThemeChange(option.id)}
                      className={`tactile-press group flex cursor-pointer flex-col gap-3 rounded-[var(--radius-md)] border p-3 text-left transition-colors ${
                        selected
                          ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] shadow-[var(--surface-shadow)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {/* Mini Theme Preview */}
                      <div
                        aria-hidden="true"
                        className="grid h-20 w-full grid-cols-[40px_1fr] overflow-hidden rounded-[var(--radius-sm)] border"
                        style={{
                          background: option.previewBg,
                          borderColor: option.borderColor,
                        }}
                      >
                        <div
                          className="flex flex-col gap-1.5 border-r p-2"
                          style={{
                            backgroundColor: option.sidebarBg,
                            borderColor: option.borderColor,
                          }}
                        >
                          <span
                            className="h-2 w-4 rounded-full"
                            style={{ backgroundColor: option.inkPrimary }}
                          />
                          <span
                            className="mt-0.5 h-1.5 w-5 rounded-full"
                            style={{ backgroundColor: option.accent }}
                          />
                          <span
                            className="h-1.5 w-4 rounded-full opacity-45"
                            style={{ backgroundColor: option.inkMuted }}
                          />
                          <span
                            className="h-1.5 w-3.5 rounded-full opacity-30"
                            style={{ backgroundColor: option.inkMuted }}
                          />
                        </div>
                        <div className="flex flex-col justify-between p-2">
                          <div
                            className="flex flex-1 flex-col items-center justify-center gap-1.5 rounded-[7px] border p-1.5"
                            style={{
                              backgroundColor: option.cardBg,
                              borderColor: option.borderColor,
                            }}
                          >
                            <span
                              className="h-2 w-11 rounded-full"
                              style={{ backgroundColor: option.inkPrimary }}
                            />
                            <span
                              className="h-1.5 w-7 rounded-full"
                              style={{ backgroundColor: option.inkMuted }}
                            />
                          </div>
                          <div className="mt-1.5 grid grid-cols-4 gap-1">
                            {option.bars.map((barColor, idx) => (
                              <span
                                key={idx}
                                className="h-1.5 rounded-full"
                                style={{ backgroundColor: barColor }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-primary)]">
                            {option.isDark ? (
                              <IconMoon size={14} className="shrink-0 text-[var(--ink-secondary)]" />
                            ) : (
                              <IconSun size={14} className="shrink-0 text-[var(--ink-secondary)]" />
                            )}
                            <span className="truncate">{option.label}</span>
                          </div>
                          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                            {option.description}
                          </p>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                              : 'border-[var(--border-strong)] bg-transparent'
                          }`}
                        >
                          {selected && <IconCheck size={12} />}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Ambient WebGL2 Shader Toggle */}
            <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <div className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <span
                    id={`${idPrefix}-shader-label`}
                    className="block text-sm font-medium text-[var(--ink-primary)]"
                  >
                    พื้นหลัง Shader เคลื่อนไหว
                  </span>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    แสดงเฉดสีเคลื่อนไหวนุ่มนวลด้านหลังหน้าจอ (ปิดเพื่อใช้พื้นหลังนิ่งและประหยัดพลังงาน)
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={shaderEnabled}
                  aria-labelledby={`${idPrefix}-shader-label`}
                  onClick={handleToggleShader}
                  className={`relative inline-flex h-[26px] w-[44px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors duration-200 ${
                    shaderEnabled
                      ? 'bg-[var(--ios-switch-on)]'
                      : 'bg-[var(--bg-seg)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block h-[22px] w-[22px] rounded-full bg-white shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      shaderEnabled ? 'translate-x-[18px]' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Study & Daily Caps */}
        {activeTab === 'study' && (
          <div key="tab-study" className={`${tabDirection} space-y-4`}>
            <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
              <CapStepperRow
                id={`${idPrefix}-words-per-day`}
                label="จำนวนคำต่อ Day Pack"
                description="แบ่งชุดคำศัพท์ใหม่ที่นำเข้าอัตโนมัติ ไม่ซ้ำข้ามชุด"
                value={settings.wordsPerDayPack}
                min={MIN_WORDS_PER_DAY_PACK}
                max={MAX_WORDS_PER_DAY_PACK}
                unitLabel="คำ"
                onChange={(next) =>
                  void onUpdateSettings({
                    wordsPerDayPack: clampWordsPerDayPack(next),
                  })
                }
              />

              <CapStepperRow
                id={`${idPrefix}-max-new`}
                label="คำใหม่สูงสุดต่อวัน"
                description="จำนวนคำใหม่ที่จะดึงเข้าคิว Daily Routine ในแต่ละรอบ"
                value={settings.maxNewPerDay}
                min={MIN_NEW_PER_DAY}
                max={MAX_NEW_PER_DAY}
                unitLabel="คำ"
                onChange={(next) =>
                  void onUpdateSettings({
                    maxNewPerDay: clampInt(
                      next,
                      MIN_NEW_PER_DAY,
                      MAX_NEW_PER_DAY,
                      10,
                    ),
                  })
                }
              />

              <CapStepperRow
                id={`${idPrefix}-max-reviews`}
                label="เพดานคำทบทวนต่อวัน (Daily Cap)"
                description="จำกัดคำค้างทบทวน FSRS ไม่ให้ถล่มหากหยุดพักไปหลายวัน"
                value={settings.maxReviewsPerDay}
                min={MIN_REVIEWS_PER_DAY}
                max={MAX_REVIEWS_PER_DAY}
                step={5}
                unitLabel="คำ"
                onChange={(next) =>
                  void onUpdateSettings({
                    maxReviewsPerDay: clampInt(
                      next,
                      MIN_REVIEWS_PER_DAY,
                      MAX_REVIEWS_PER_DAY,
                      20,
                    ),
                  })
                }
              />
            </div>

            {/* Behavior Preferences Group */}
            <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
              {/* Auto-play Audio Switch (iOS Green Switch) */}
              <div className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <span
                    id={`${idPrefix}-autoplay-label`}
                    className="block text-sm font-medium text-[var(--ink-primary)]"
                  >
                    เล่นเสียงอ่านอัตโนมัติเมื่อพลิกการ์ด
                  </span>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    อ่านออกเสียงคำศัพท์ทันทีที่เปิดดูเฉลย
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.autoPlayAudio}
                  aria-labelledby={`${idPrefix}-autoplay-label`}
                  onClick={handleToggleAutoPlay}
                  className={`relative inline-flex h-[26px] w-[44px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors duration-200 ${
                    settings.autoPlayAudio
                      ? 'bg-[var(--ios-switch-on)]'
                      : 'bg-[var(--bg-seg)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block h-[22px] w-[22px] rounded-full bg-white shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      settings.autoPlayAudio ? 'translate-x-[18px]' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Default Study Direction */}
              <div className="space-y-2.5 p-4">
                <div>
                  <span
                    id={`${idPrefix}-direction-label`}
                    className="block text-sm font-medium text-[var(--ink-primary)]"
                  >
                    ทิศทางการทบทวนเริ่มต้น
                  </span>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    เลือกด้านที่แสดงก่อนบนหน้าการ์ด (สลับชั่วคราวได้ตลอดขณะทบทวน)
                  </p>
                </div>

                <div
                  role="radiogroup"
                  aria-labelledby={`${idPrefix}-direction-label`}
                  className="grid grid-cols-2 gap-2"
                >
                  {(
                    [
                      { id: 'word-first', label: 'คำศัพท์ → ความหมาย' },
                      { id: 'meaning-first', label: 'ความหมาย → คำศัพท์' },
                    ] as const
                  ).map((opt) => {
                    const active = settings.studyDirection === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => handleDirectionChange(opt.id)}
                        className={`tactile-press cursor-pointer rounded-[var(--radius-sm)] border px-3 py-2 text-xs font-medium ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TTS Voice Picker */}
        {activeTab === 'audio' && (
          <div key="tab-audio" className={`${tabDirection} space-y-4`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                  เลือกเสียงอ่านแยกตามภาษา
                </h3>
                <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                  รองรับการออกเสียงทุกภาษาอัตโนมัติ — ใช้เสียงในเครื่องเมื่อมี และสลับเป็นเสียงออนไลน์ (แคชออฟไลน์ในเครื่อง) ให้อัตโนมัติหากอุปกรณ์ไม่มีแพ็กเสียงภาษานั้น
                </p>
              </div>

              {ttsSupported && voices.length > 0 && (
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                  <input
                    type="checkbox"
                    checked={showAllVoices}
                    onChange={(e) => setShowAllVoices(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[var(--accent-primary)]"
                  />
                  <span>แสดงทุกเสียงในเครื่อง</span>
                </label>
              )}
            </div>

            {!ttsSupported ? (
              <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--status-hard-border)] bg-[var(--status-hard-bg)] p-4 text-xs text-[var(--status-hard-fg)]">
                <IconAlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>
                  เบราว์เซอร์นี้ไม่รองรับการเล่นเสียง — แนะนำเปิดบน Chrome, Edge หรือ Safari
                  เพื่อใช้งานเสียงอ่านฟรีทุกภาษา
                </span>
              </div>
            ) : (
              <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
                {languages.map((language) => {
                  const prefix = getLangPrefix(language.ttsLang);
                  const matchingVoices = voices.filter(
                    (voice) => getLangPrefix(voice.lang) === prefix,
                  );
                  const selectableVoices =
                    showAllVoices || matchingVoices.length === 0
                      ? voices
                      : matchingVoices;
                  const isTestingThis = activeTestingLanguageId === language.id;
                  const isCloudForced = language.preferredVoiceURI === CLOUD_VOICE_URI;
                  const hasLocalVoice = matchingVoices.length > 0;

                  return (
                    <div key={language.id} className="space-y-2.5 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="inline-flex min-w-[2.25rem] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-xs font-semibold text-[var(--ink-primary)]">
                            {language.code}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium text-[var(--ink-primary)]">
                              {language.name}
                              <span className="ml-1.5 text-xs font-normal text-[var(--ink-secondary)]">
                                {language.nativeName}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span
                            className={`rounded-[var(--radius-sm)] border px-1.5 py-0.5 text-xs font-medium ${
                              isCloudForced || !hasLocalVoice
                                ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                : 'border-[var(--status-good-border)] bg-[var(--status-good-bg)] text-[var(--status-good-fg)]'
                            }`}
                          >
                            {isCloudForced
                              ? 'เสียงออนไลน์ (แคชออฟไลน์)'
                              : hasLocalVoice
                                ? 'เสียงในเครื่องพร้อมใช้'
                                : 'ออนไลน์อัตโนมัติ'}
                          </span>
                          <span className="font-mono text-xs text-[var(--ink-hint)]">
                            {language.ttsLang}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <select
                          aria-label={`เลือกเสียงอ่านภาษา ${language.name}`}
                          value={language.preferredVoiceURI ?? ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            void onUpdateLanguageVoice(
                              language.id,
                              val ? val : undefined,
                            );
                          }}
                          className="min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)]"
                        >
                          <option value="">
                            อัตโนมัติ — {hasLocalVoice ? 'เสียงในเครื่อง' : 'เสียงออนไลน์'} ({language.ttsLang})
                          </option>
                          <option value={CLOUD_VOICE_URI}>
                            เสียงออนไลน์ทุกภาษา (Cloud TTS · แคชออฟไลน์)
                          </option>
                          {selectableVoices.length > 0 && (
                            <optgroup label="เสียงในอุปกรณ์ (Web Speech API)">
                              {selectableVoices.map((voice) => (
                                <option key={voice.voiceURI} value={voice.voiceURI}>
                                  {voice.name} ({voice.lang})
                                </option>
                              ))}
                            </optgroup>
                          )}
                        </select>

                        <button
                          type="button"
                          onClick={() => handleTestVoice(language)}
                          className={`tactile-press inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium ${
                            isTestingThis
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]'
                          }`}
                        >
                          {isTestingThis ? (
                            <AudioEqualizer size="sm" />
                          ) : (
                            <IconVolume size={14} />
                          )}
                          <span>{isTestingThis ? 'หยุดฟัง' : 'ทดลองฟัง'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Languages & Backup */}
        {activeTab === 'data' && (
          <div key="tab-data" className={`${tabDirection} space-y-4`}>
            {/* Account & Cloud Sync Card */}
            {userEmail && (
              <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-primary)]">
                      <IconCloud size={15} className="shrink-0 text-[var(--accent-primary)]" />
                      <span className="truncate">{userEmail}</span>
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      {syncState === 'syncing'
                        ? 'กำลังซิงก์ข้อมูลข้ามเครื่อง...'
                        : syncState === 'offline'
                          ? 'ออฟไลน์ — จะซิงก์อัตโนมัติเมื่อกลับมาออนไลน์'
                          : syncState === 'error'
                            ? `ซิงก์ไม่สำเร็จ: ${syncError ?? 'ลองใหม่อีกครั้ง'}`
                            : lastSyncedAt
                              ? `ซิงก์ล่าสุดเมื่อ ${formatBackupTimestamp(lastSyncedAt)}`
                              : 'เชื่อมต่อซิงก์ข้ามเครื่องแล้ว'}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {onSyncNow && (
                      <button
                        type="button"
                        disabled={syncState === 'syncing'}
                        onClick={onSyncNow}
                        className="tactile-press inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-50"
                      >
                        <IconRefresh size={13} />
                        <span>ซิงก์ตอนนี้</span>
                      </button>
                    )}
                    {onSignOut && (
                      <button
                        type="button"
                        onClick={onSignOut}
                        className="tactile-press inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--status-again-border)] bg-[var(--status-again-bg)] px-3 py-1.5 text-xs font-medium text-[var(--status-again-fg)] hover:opacity-90"
                      >
                        <IconLogOut size={13} />
                        <span>ออกจากระบบ</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Backup Status Card */}
            <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-[var(--ink-primary)]">
                    สำรองและย้ายข้อมูล (.json / .tsv)
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)]">
                    {backupStatus.formattedDate ? (
                      <>
                        สำรองล่าสุดเมื่อ{' '}
                        <span className="font-medium text-[var(--ink-primary)] tabular-nums">
                          {backupStatus.formattedDate}
                        </span>
                        {backupStatus.daysAgo !== null && (
                          <span className="ml-1 tabular-nums">
                            ({backupStatus.daysAgo} วันที่แล้ว)
                          </span>
                        )}
                      </>
                    ) : (
                      'ยังไม่มีประวัติการสำรองข้อมูล — แนะนำส่งออกเก็บไว้เป็นระยะ'
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onOpenBackup}
                  className="tactile-press inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-3.5 py-2 text-xs font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
                >
                  <IconDownload size={14} />
                  <span>เปิดหน้าต่างสำรองข้อมูล</span>
                </button>
              </div>
            </div>

            {/* Active Languages List */}
            <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] p-4">
              <div className="text-xs font-semibold text-[var(--ink-secondary)]">
                ภาษาที่เปิดใช้งานในเครื่อง ({languages.length})
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {languages.map((lang) => (
                  <span
                    key={lang.id}
                    className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs"
                  >
                    <span className="font-mono font-semibold text-[var(--ink-primary)]">
                      {lang.code}
                    </span>
                    <span className="text-[var(--ink-secondary)]">{lang.name}</span>
                    <span className="text-[var(--ink-hint)]">· {lang.levelSystem}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Smooth CSS Grid Accordion for Adding Custom Language */}
            <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)]">
              <button
                type="button"
                aria-expanded={customFormOpen}
                onClick={() => setCustomFormOpen((v) => !v)}
                className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-3.5 text-left transition-colors hover:bg-[var(--bg-hover)]"
              >
                <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-primary)]">
                  <IconPlus size={15} className="text-[var(--accent-primary)]" />
                  <span>เพิ่มภาษาและระดับภาษาเอง</span>
                </span>
                <IconChevronDown
                  size={16}
                  className={`text-[var(--ink-secondary)] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    customFormOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <div className="accordion-grid" data-open={customFormOpen}>
                <div className="accordion-inner">
                  <form
                    onSubmit={handleCustomLanguageSubmit}
                    noValidate
                    className="space-y-3 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <label
                          htmlFor={`${idPrefix}-custom-code`}
                          className="block text-xs font-medium text-[var(--ink-secondary)]"
                        >
                          รหัสภาษา ISO *
                        </label>
                        <input
                          id={`${idPrefix}-custom-code`}
                          type="text"
                          maxLength={5}
                          placeholder="DE, FR, ES"
                          value={customCode}
                          onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
                          className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-sm uppercase text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`${idPrefix}-custom-tts`}
                          className="block text-xs font-medium text-[var(--ink-secondary)]"
                        >
                          TTS Locale *
                        </label>
                        <input
                          id={`${idPrefix}-custom-tts`}
                          type="text"
                          placeholder="de-DE, fr-FR"
                          value={customTtsLang}
                          onChange={(e) => setCustomTtsLang(e.target.value)}
                          className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`${idPrefix}-custom-name`}
                          className="block text-xs font-medium text-[var(--ink-secondary)]"
                        >
                          ชื่อภาษา (อังกฤษ) *
                        </label>
                        <input
                          id={`${idPrefix}-custom-name`}
                          type="text"
                          placeholder="German"
                          value={customName}
                          onChange={(e) => setCustomName(e.target.value)}
                          className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`${idPrefix}-custom-native`}
                          className="block text-xs font-medium text-[var(--ink-secondary)]"
                        >
                          ชื่อภาษาท้องถิ่น
                        </label>
                        <input
                          id={`${idPrefix}-custom-native`}
                          type="text"
                          placeholder="Deutsch"
                          value={customNativeName}
                          onChange={(e) => setCustomNativeName(e.target.value)}
                          className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor={`${idPrefix}-custom-system`}
                        className="block text-xs font-medium text-[var(--ink-secondary)]"
                      >
                        ชื่อระบบระดับภาษา
                      </label>
                      <input
                        id={`${idPrefix}-custom-system`}
                        type="text"
                        placeholder="Goethe A1–C1"
                        value={customLevelSystem}
                        onChange={(e) => setCustomLevelSystem(e.target.value)}
                        className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor={`${idPrefix}-custom-levels`}
                        className="block text-xs font-medium text-[var(--ink-secondary)]"
                      >
                        รายการระดับ (คั่นด้วยจุลภาค) *
                      </label>
                      <input
                        id={`${idPrefix}-custom-levels`}
                        type="text"
                        placeholder="A1, A2, B1, B2"
                        value={customLevelsInput}
                        onChange={(e) => setCustomLevelsInput(e.target.value)}
                        className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
                      />
                      {parsedCustomLevels.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {parsedCustomLevels.map((lv) => (
                            <span
                              key={lv}
                              className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 text-xs text-[var(--ink-secondary)]"
                            >
                              {lv}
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
                        <IconAlertCircle size={14} className="mt-0.5 shrink-0" />
                        <span>{formError}</span>
                      </div>
                    )}

                    {formSuccess && (
                      <div
                        role="status"
                        className="flex items-start gap-2 rounded-[var(--radius-sm)] border border-[var(--status-good-border)] bg-[var(--status-good-bg)] px-3 py-2 text-xs text-[var(--status-good-fg)]"
                      >
                        <IconCheck size={14} className="mt-0.5 shrink-0" />
                        <span>{formSuccess}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isAddingLanguage}
                      className="tactile-press inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-3.5 py-2 text-xs font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] disabled:opacity-50"
                    >
                      <IconPlus size={14} />
                      <span>{isAddingLanguage ? 'กำลังเพิ่ม...' : 'เพิ่มภาษาเข้าแอป'}</span>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
}
