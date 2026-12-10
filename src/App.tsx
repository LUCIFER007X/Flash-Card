import { useCallback, useEffect, useMemo, useState } from 'react';
import { Drawer } from '@/components/Drawer';
import {
  IconAlertCircle,
  IconBookOpen,
  IconDatabase,
  IconDownload,
  IconLayers,
  IconSettings,
} from '@/components/Icons';
import { isCardDue, isMasteredCard } from '@/domain/srs';
import {
  DEFAULT_USER_SETTINGS,
  type Card,
  type DayPack,
  type Language,
  type Level,
  type RatingValue,
  type ThemeName,
  type UserSettings,
} from '@/domain/types';
import { DayPackGrid } from '@/features/days/DayPackGrid';
import { MobileTopBar } from '@/features/navigation/MobileTopBar';
import { Sidebar } from '@/features/navigation/Sidebar';
import type { LevelSummary } from '@/features/navigation/types';
import { SettingsDrawer } from '@/features/settings/SettingsDrawer';
import {
  StudyWorkspace,
  type StudySessionSource,
} from '@/features/study/StudyWorkspace';
import { BackupDrawer } from '@/features/vault/BackupDrawer';
import { BulkImportDrawer } from '@/features/vault/BulkImportDrawer';
import { QuickAddDrawer } from '@/features/vault/QuickAddDrawer';
import { WordVaultView } from '@/features/vault/WordVaultView';
import { useTheme } from '@/hooks/useTheme';
import { db } from '@/storage/db';
import {
  addCustomLanguageAndLevels,
  getSettings,
  updateLanguageVoice,
  updateSettings,
} from '@/storage/repositories';
import { seedDatabaseIfEmpty } from '@/storage/seed';

type ActiveTab = 'study' | 'days' | 'vault';

const SEVEN_DAYS_MS = 7 * 86_400_000;

interface AppSnapshot {
  languages: Language[];
  levels: Level[];
  dayPacks: DayPack[];
  cards: Card[];
  latestRatingsByLevel: Record<string, Record<string, RatingValue>>;
  totalReviewLogs: number;
  settings: UserSettings;
  loadedAt: number;
}

async function loadAppSnapshot(): Promise<AppSnapshot> {
  const [languages, levels, dayPacks, cards, reviewLogs, settings] = await Promise.all([
    db.languages.orderBy('order').toArray(),
    db.levels.toArray(),
    db.dayPacks.toArray(),
    db.cards.toArray(),
    db.reviewLogs.toArray(),
    getSettings(db),
  ]);

  levels.sort((a, b) => a.order - b.order);
  dayPacks.sort((a, b) => a.dayNumber - b.dayNumber);
  cards.sort((a, b) => a.createdAt - b.createdAt);
  reviewLogs.sort((a, b) => a.reviewedAt - b.reviewedAt);

  const latestRatingsByLevel: Record<string, Record<string, RatingValue>> = {};
  for (const log of reviewLogs) {
    let levelMap = latestRatingsByLevel[log.levelId];
    if (!levelMap) {
      levelMap = {};
      latestRatingsByLevel[log.levelId] = levelMap;
    }
    levelMap[log.cardId] = log.rating;
  }

  return {
    languages,
    levels,
    dayPacks,
    cards,
    latestRatingsByLevel,
    totalReviewLogs: reviewLogs.length,
    settings,
    loadedAt: Date.now(),
  };
}

export function App() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<AppSnapshot | null>(null);

  const [selectedLanguageId, setSelectedLanguageId] = useState<string>('jp');
  const [selectedLevelId, setSelectedLevelId] = useState<string>('jp-n5');
  const [activeTab, setActiveTab] = useState<ActiveTab>('study');
  const [sessionSource, setSessionSource] = useState<StudySessionSource>({ type: 'daily' });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [quickAddState, setQuickAddState] = useState<{
    open: boolean;
    dayPackId?: string;
  }>({ open: false });

  const { theme, setTheme } = useTheme('kanso-light');

  const refreshData = useCallback(async () => {
    const next = await loadAppSnapshot();
    setSnapshot(next);
    setTheme(next.settings.theme);

    setSelectedLanguageId((prevLangId) => {
      const langExists = next.languages.some((l) => l.id === prevLangId);
      const validLangId = langExists ? prevLangId : (next.languages[0]?.id ?? 'jp');
      setSelectedLevelId((prevLevelId) => {
        const langLevels = next.levels.filter((lv) => lv.languageId === validLangId);
        if (langLevels.some((lv) => lv.id === prevLevelId)) {
          return prevLevelId;
        }
        return langLevels[0]?.id ?? prevLevelId;
      });
      return validLangId;
    });
  }, [setTheme]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await seedDatabaseIfEmpty(db);
        const initial = await loadAppSnapshot();
        if (!active) return;
        setSnapshot(initial);
        setTheme(initial.settings.theme);
        if (initial.languages.length > 0) {
          const firstLang = initial.languages[0]!;
          setSelectedLanguageId(firstLang.id);
          const firstLevel = initial.levels.find((lv) => lv.languageId === firstLang.id);
          if (firstLevel) {
            setSelectedLevelId(firstLevel.id);
          }
        }
        setLoadError(null);
      } catch (err) {
        if (!active) return;
        setLoadError(
          err instanceof Error ? err.message : 'ไม่สามารถโหลดฐานข้อมูลในเครื่องได้',
        );
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [setTheme]);

  const settings = snapshot?.settings ?? DEFAULT_USER_SETTINGS;
  const languages = useMemo(() => snapshot?.languages ?? [], [snapshot]);
  const allLevels = useMemo(() => snapshot?.levels ?? [], [snapshot]);
  const allDayPacks = useMemo(() => snapshot?.dayPacks ?? [], [snapshot]);
  const allCards = useMemo(() => snapshot?.cards ?? [], [snapshot]);
  const latestRatingsByLevel = useMemo(
    () => snapshot?.latestRatingsByLevel ?? {},
    [snapshot],
  );

  const selectedLanguage = useMemo(
    () => languages.find((l) => l.id === selectedLanguageId) ?? languages[0],
    [languages, selectedLanguageId],
  );

  const currentLanguageLevels = useMemo(
    () =>
      selectedLanguage
        ? allLevels.filter((lv) => lv.languageId === selectedLanguage.id)
        : [],
    [allLevels, selectedLanguage],
  );

  const selectedLevel = useMemo(
    () =>
      currentLanguageLevels.find((lv) => lv.id === selectedLevelId) ??
      currentLanguageLevels[0],
    [currentLanguageLevels, selectedLevelId],
  );

  const levelSummariesByLang = useMemo(() => {
    const nowMs = snapshot?.loadedAt ?? 0;
    const cardsByLevel = new Map<string, Card[]>();
    for (const card of allCards) {
      let bucket = cardsByLevel.get(card.levelId);
      if (!bucket) {
        bucket = [];
        cardsByLevel.set(card.levelId, bucket);
      }
      bucket.push(card);
    }

    const result: Record<string, LevelSummary[]> = {};
    for (const lang of languages) {
      const langLevels = allLevels.filter((lv) => lv.languageId === lang.id);
      result[lang.id] = langLevels.map((level) => {
        const cards = cardsByLevel.get(level.id) ?? [];
        const ratingsMap = latestRatingsByLevel[level.id] ?? {};
        let masteredCards = 0;
        let dueCards = 0;
        for (const card of cards) {
          if (isMasteredCard(card.srs, ratingsMap[card.id])) {
            masteredCards += 1;
          }
          if (isCardDue(card.srs, nowMs)) {
            dueCards += 1;
          }
        }
        return {
          level,
          totalCards: cards.length,
          masteredCards,
          dueCards,
        };
      });
    }
    return result;
  }, [allCards, allLevels, languages, latestRatingsByLevel, snapshot?.loadedAt]);

  const currentLevelDayPacks = useMemo(
    () =>
      selectedLevel
        ? allDayPacks.filter((dp) => dp.levelId === selectedLevel.id)
        : [],
    [allDayPacks, selectedLevel],
  );

  const currentLevelCards = useMemo(
    () =>
      selectedLevel ? allCards.filter((c) => c.levelId === selectedLevel.id) : [],
    [allCards, selectedLevel],
  );

  const currentLanguageCards = useMemo(
    () =>
      selectedLanguage
        ? allCards.filter((c) => c.languageId === selectedLanguage.id)
        : [],
    [allCards, selectedLanguage],
  );

  const currentLanguageDayPacks = useMemo(
    () =>
      selectedLanguage
        ? allDayPacks.filter((dp) => dp.languageId === selectedLanguage.id)
        : [],
    [allDayPacks, selectedLanguage],
  );

  const dayPacksByLevel = useMemo(() => {
    const map: Record<string, DayPack[]> = {};
    for (const pack of currentLanguageDayPacks) {
      let list = map[pack.levelId];
      if (!list) {
        list = [];
        map[pack.levelId] = list;
      }
      list.push(pack);
    }
    return map;
  }, [currentLanguageDayPacks]);

  const currentLevelCardCountsByPackId = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const card of currentLevelCards) {
      counts[card.dayPackId] = (counts[card.dayPackId] ?? 0) + 1;
    }
    return counts;
  }, [currentLevelCards]);

  const nextLevel = useMemo(() => {
    if (!selectedLevel) return undefined;
    const idx = currentLanguageLevels.findIndex((lv) => lv.id === selectedLevel.id);
    if (idx < 0 || idx + 1 >= currentLanguageLevels.length) return undefined;
    return currentLanguageLevels[idx + 1];
  }, [currentLanguageLevels, selectedLevel]);

  const needsBackupReminder = useMemo(() => {
    if (!snapshot) return false;
    if (snapshot.totalReviewLogs === 0 && snapshot.cards.length <= 220) {
      return false;
    }
    if (!settings.lastBackupAt) return true;
    return snapshot.loadedAt - settings.lastBackupAt > SEVEN_DAYS_MS;
  }, [settings.lastBackupAt, snapshot]);

  const handleSelectLanguage = useCallback(
    (languageId: string) => {
      setSelectedLanguageId(languageId);
      const firstLevel = allLevels.find((lv) => lv.languageId === languageId);
      if (firstLevel) {
        setSelectedLevelId(firstLevel.id);
      }
      setSessionSource({ type: 'daily' });
    },
    [allLevels],
  );

  const handleSelectLevel = useCallback((languageId: string, levelId: string) => {
    setSelectedLanguageId(languageId);
    setSelectedLevelId(levelId);
    setSessionSource({ type: 'daily' });
  }, []);

  const handleUpdateSettings = useCallback(
    async (patch: Partial<Omit<UserSettings, 'id'>>) => {
      if (patch.theme) {
        setTheme(patch.theme);
      }
      const next = await updateSettings(patch, db);
      setSnapshot((prev) => (prev ? { ...prev, settings: next } : prev));
    },
    [setTheme],
  );

  const handleToggleTheme = useCallback(() => {
    const nextTheme: ThemeName =
      theme === 'kanso-light' ? 'mono-dark' : 'kanso-light';
    void handleUpdateSettings({ theme: nextTheme });
  }, [handleUpdateSettings, theme]);

  const handleUpdateLanguageVoice = useCallback(
    async (languageId: string, voiceURI: string | undefined) => {
      await updateLanguageVoice(languageId, voiceURI, db);
      await refreshData();
    },
    [refreshData],
  );

  const handleAddCustomLanguage = useCallback(
    async (language: Language, levels: Level[]) => {
      await addCustomLanguageAndLevels(language, levels, db);
      await refreshData();
      setSelectedLanguageId(language.id);
      if (levels[0]) {
        setSelectedLevelId(levels[0].id);
      }
      setSessionSource({ type: 'daily' });
    },
    [refreshData],
  );

  const handleDrillDay = useCallback((dayPackId: string, mode: 'all' | 'weak') => {
    setSessionSource({ type: 'day', dayPackId, drillMode: mode });
    setActiveTab('study');
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-[var(--ink-secondary)]">
        <div className="flex items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-3 text-sm">
          <span className="inline-block h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
          <span>กำลังเตรียมคลังคำศัพท์ในเครื่อง...</span>
        </div>
      </div>
    );
  }

  if (loadError || !selectedLanguage || !selectedLevel) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] p-6 text-[var(--ink-primary)]">
        <div className="max-w-md rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center gap-2 text-[var(--status-again-fg)]">
            <IconAlertCircle size={18} />
            <h1 className="text-base font-semibold">เกิดข้อผิดพลาดในการโหลดข้อมูล</h1>
          </div>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            {loadError ?? 'ไม่พบข้อมูลภาษาเริ่มต้นใน IndexedDB'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="tactile-press mt-4 inline-flex cursor-pointer items-center rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-4 py-2 text-sm font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
          >
            โหลดหน้าใหม่
          </button>
        </div>
      </div>
    );
  }

  const currentLangSummaries = levelSummariesByLang[selectedLanguage.id] ?? [];
  const currentLevelRatings = latestRatingsByLevel[selectedLevel.id] ?? {};

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] md:flex-row">
      {/* Desktop Mono Studio Sidebar */}
      <Sidebar
        languages={languages}
        selectedLanguageId={selectedLanguage.id}
        levelSummariesByLang={levelSummariesByLang}
        selectedLevelId={selectedLevel.id}
        onSelectLanguage={handleSelectLanguage}
        onSelectLevel={handleSelectLevel}
        onOpenBackup={() => setBackupOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        needsBackupReminder={needsBackupReminder}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Mobile Compact Top Bar + Horizontal Level Strip */}
      <MobileTopBar
        languages={languages}
        selectedLanguageId={selectedLanguage.id}
        levelSummaries={currentLangSummaries}
        selectedLevelId={selectedLevel.id}
        onSelectLanguage={handleSelectLanguage}
        onSelectLevel={(levelId) => handleSelectLevel(selectedLanguage.id, levelId)}
        onOpenMenu={() => setMobileMenuOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Content Canvas */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5 md:px-8 md:py-4">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-hint)]">
                <span className="font-mono font-semibold text-[var(--ink-secondary)]">
                  {selectedLanguage.code}
                </span>
                <span>/</span>
                <span>{selectedLanguage.name}</span>
                <span>/</span>
                <span className="font-medium text-[var(--ink-primary)]">
                  {selectedLevel.label}
                </span>
              </div>
              <h1 className="mt-0.5 truncate text-lg font-semibold tracking-tight text-[var(--ink-primary)] sm:text-xl">
                {selectedLevel.label}
                <span className="ml-2 text-sm font-normal text-[var(--ink-secondary)]">
                  {selectedLevel.subtitle}
                </span>
              </h1>
            </div>

            {/* Primary View Switcher */}
            <nav
              aria-label="มุมมองหลัก"
              className="inline-flex shrink-0 items-center self-start rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] p-1 sm:self-auto"
            >
              {(
                [
                  { id: 'study', label: 'ทบทวน', Icon: IconBookOpen },
                  { id: 'days', label: 'รายวัน (Day Packs)', Icon: IconLayers },
                  { id: 'vault', label: 'คลังคำศัพท์', Icon: IconDatabase },
                ] as const
              ).map(({ id, label, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`tactile-press inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-hairline)]'
                        : 'border border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <Icon size={14} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 md:px-8 md:py-7">
          {activeTab === 'study' && (
            <StudyWorkspace
              language={selectedLanguage}
              level={selectedLevel}
              dayPacks={currentLevelDayPacks}
              levelCards={currentLevelCards}
              latestRatings={currentLevelRatings}
              settings={settings}
              sessionSource={sessionSource}
              onClearDaySession={() => setSessionSource({ type: 'daily' })}
              onSelectDayPacksView={() => setActiveTab('days')}
              onSelectNextLevel={
                nextLevel
                  ? () => handleSelectLevel(selectedLanguage.id, nextLevel.id)
                  : undefined
              }
              onDataMutated={refreshData}
              onUpdateSettings={handleUpdateSettings}
            />
          )}

          {activeTab === 'days' && (
            <DayPackGrid
              level={selectedLevel}
              dayPacks={currentLevelDayPacks}
              levelCards={currentLevelCards}
              latestRatings={currentLevelRatings}
              onDrillDay={handleDrillDay}
              onOpenQuickAdd={(dayPackId) =>
                setQuickAddState({ open: true, dayPackId })
              }
              onOpenBulkImport={() => setBulkImportOpen(true)}
            />
          )}

          {activeTab === 'vault' && (
            <WordVaultView
              language={selectedLanguage}
              levels={currentLanguageLevels}
              selectedLevel={selectedLevel}
              allLanguageCards={currentLanguageCards}
              allLanguageDayPacks={currentLanguageDayPacks}
              latestRatingsByLevel={latestRatingsByLevel}
              onOpenQuickAdd={(dayPackId) =>
                setQuickAddState({ open: true, dayPackId })
              }
              onOpenBulkImport={() => setBulkImportOpen(true)}
              onOpenBackup={() => setBackupOpen(true)}
              onDataMutated={refreshData}
            />
          )}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="ภาษาและระดับทั้งหมด"
        subtitle="เลือกภาษา ระดับ หรือจัดการข้อมูลสำรอง"
        widthClassName="max-w-sm"
      >
        <div className="space-y-4">
          {languages.map((lang) => {
            const summaries = levelSummariesByLang[lang.id] ?? [];
            return (
              <div
                key={lang.id}
                className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] p-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-xs font-semibold">
                      {lang.code}
                    </span>
                    <span className="text-sm font-semibold">{lang.name}</span>
                  </div>
                  <span className="text-xs text-[var(--ink-hint)]">{lang.levelSystem}</span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  {summaries.map((summary) => {
                    const active = summary.level.id === selectedLevel.id;
                    return (
                      <button
                        key={summary.level.id}
                        type="button"
                        onClick={() => {
                          handleSelectLevel(lang.id, summary.level.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`tactile-press flex cursor-pointer items-center justify-between rounded-[var(--radius-sm)] border px-2.5 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--ink-primary)] font-semibold'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <span>{summary.level.label}</span>
                        <span className="tabular-nums text-[var(--ink-hint)]">
                          {summary.masteredCards}/{summary.totalCards}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div className="flex flex-col gap-2 border-t border-[var(--border-hairline)] pt-3">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setBackupOpen(true);
              }}
              className="tactile-press flex cursor-pointer items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm font-medium text-[var(--ink-primary)]"
            >
              <span className="inline-flex items-center gap-2">
                <IconDownload size={16} />
                <span>สำรอง / กู้คืนข้อมูล (.json / .tsv)</span>
              </span>
              {needsBackupReminder && (
                <span className="h-2 w-2 rounded-full bg-[var(--status-hard-fg)]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setSettingsOpen(true);
              }}
              className="tactile-press flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm font-medium text-[var(--ink-primary)]"
            >
              <IconSettings size={16} />
              <span>ตั้งค่าแอป เสียงอ่าน และธีม</span>
            </button>
          </div>
        </div>
      </Drawer>

      {/* Feature Drawers */}
      <QuickAddDrawer
        open={quickAddState.open}
        onClose={() => setQuickAddState({ open: false })}
        language={selectedLanguage}
        levels={currentLanguageLevels}
        defaultLevelId={selectedLevel.id}
        dayPacksByLevel={dayPacksByLevel}
        defaultDayPackId={quickAddState.dayPackId}
        wordsPerDayPack={settings.wordsPerDayPack}
        onCreated={refreshData}
      />

      <BulkImportDrawer
        open={bulkImportOpen}
        onClose={() => setBulkImportOpen(false)}
        language={selectedLanguage}
        level={selectedLevel}
        existingDayPacks={currentLevelDayPacks}
        existingCardCountsByPackId={currentLevelCardCountsByPackId}
        wordsPerDayPack={settings.wordsPerDayPack}
        onImported={refreshData}
      />

      <BackupDrawer
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        currentLevel={selectedLevel}
        currentLevelCards={currentLevelCards}
        lastBackupAt={settings.lastBackupAt}
        onRestored={refreshData}
        onExported={refreshData}
      />

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        languages={languages}
        onUpdateSettings={handleUpdateSettings}
        onUpdateLanguageVoice={handleUpdateLanguageVoice}
        onAddCustomLanguage={handleAddCustomLanguage}
        onOpenBackup={() => {
          setSettingsOpen(false);
          setBackupOpen(true);
        }}
      />
    </div>
  );
}
