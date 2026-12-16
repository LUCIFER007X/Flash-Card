import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AmbientShaderCanvas } from '@/components/AmbientShaderCanvas';
import { Drawer } from '@/components/Drawer';
import {
  IconAlertCircle,
  IconAlphabet,
  IconBookOpen,
  IconDatabase,
  IconLayers,
  IconMoon,
  IconPanelLeft,
  IconSettings,
  IconSparkles,
  IconSun,
} from '@/components/Icons';
import { ProgressBar } from '@/components/ProgressBar';
import { isCardDue, isMasteredCard } from '@/domain/srs';
import {
  DEFAULT_USER_SETTINGS,
  type Card,
  type DayPack,
  type GrammarPoint,
  type Language,
  type Level,
  type RatingValue,
  type ReviewLog,
  type ThemeName,
  type UserSettings,
} from '@/domain/types';
import { AuthScreen } from '@/features/auth/AuthScreen';
import { MobileTopBar } from '@/features/navigation/MobileTopBar';
import { Sidebar } from '@/features/navigation/Sidebar';
import type { LevelSummary } from '@/features/navigation/types';
import {
  StudyWorkspace,
  type StudySessionSource,
} from '@/features/study/StudyWorkspace';
import { useAuth } from '@/hooks/useAuth';

const DayPackGrid = lazy(() =>
  import('@/features/days/DayPackGrid').then((m) => ({ default: m.DayPackGrid })),
);
const AlphabetWorkspace = lazy(() =>
  import('@/features/alphabet/AlphabetWorkspace').then((m) => ({
    default: m.AlphabetWorkspace,
  })),
);
const GrammarWorkspace = lazy(() =>
  import('@/features/grammar/GrammarWorkspace').then((m) => ({
    default: m.GrammarWorkspace,
  })),
);
const WordVaultView = lazy(() =>
  import('@/features/vault/WordVaultView').then((m) => ({ default: m.WordVaultView })),
);
const QuickAddDrawer = lazy(() =>
  import('@/features/vault/QuickAddDrawer').then((m) => ({ default: m.QuickAddDrawer })),
);
const BulkImportDrawer = lazy(() =>
  import('@/features/vault/BulkImportDrawer').then((m) => ({
    default: m.BulkImportDrawer,
  })),
);
const BackupDrawer = lazy(() =>
  import('@/features/vault/BackupDrawer').then((m) => ({ default: m.BackupDrawer })),
);
const SettingsDrawer = lazy(() =>
  import('@/features/settings/SettingsDrawer').then((m) => ({
    default: m.SettingsDrawer,
  })),
);
import { useSlidingIndicator } from '@/hooks/useSlidingIndicator';
import { runAnimatedThemeTransition, useTheme } from '@/hooks/useTheme';
import {
  syncAllCatalogPacks,
  syncAllGrammarPacks,
  type CatalogSyncProgress,
  type GrammarSyncProgress,
} from '@/storage/catalogSync';
import { db } from '@/storage/db';
import {
  addCustomLanguageAndLevels,
  getSettings,
  updateLanguageVoice,
  updateSettings,
} from '@/storage/repositories';
import { seedDatabaseIfEmpty } from '@/storage/seed';

type ActiveTab = 'study' | 'days' | 'alphabet' | 'grammar' | 'vault';

const SEVEN_DAYS_MS = 7 * 86_400_000;

const TAB_ORDER: Record<ActiveTab, number> = {
  study: 0,
  days: 1,
  alphabet: 2,
  grammar: 3,
  vault: 4,
};

type ViewTransitionClass =
  | 'view-enter'
  | 'view-slide-forward'
  | 'view-slide-backward'
  | 'view-level-enter';

interface AppSnapshot {
  languages: Language[];
  levels: Level[];
  activeLanguageId: string;
  languageDayPacks: DayPack[];
  languageCards: Card[];
  languageGrammarPoints: GrammarPoint[];
  levelSummariesByLang: Record<string, LevelSummary[]>;
  latestRatingsByLevel: Record<string, Record<string, RatingValue>>;
  reviewLogs: ReviewLog[];
  totalReviewLogs: number;
  settings: UserSettings;
  loadedAt: number;
}

async function loadAppSnapshot(preferredLanguageId?: string): Promise<AppSnapshot> {
  const loadedAt = Date.now();
  const [languages, levels, reviewLogs, settings] = await Promise.all([
    db.languages.orderBy('order').toArray(),
    db.levels.toArray(),
    db.reviewLogs.toArray(),
    getSettings(db),
  ]);

  levels.sort((a, b) => a.order - b.order);
  reviewLogs.sort((a, b) => a.reviewedAt - b.reviewedAt);

  const activeLanguageId =
    preferredLanguageId && languages.some((l) => l.id === preferredLanguageId)
      ? preferredLanguageId
      : (languages[0]?.id ?? 'jp');

  const latestRatingsByLevel: Record<string, Record<string, RatingValue>> = {};
  for (const log of reviewLogs) {
    let levelMap = latestRatingsByLevel[log.levelId];
    if (!levelMap) {
      levelMap = {};
      latestRatingsByLevel[log.levelId] = levelMap;
    }
    levelMap[log.cardId] = log.rating;
  }

  // Compute lightweight per-level counts across all languages without retaining all 17k+ cards in React state
  const countsByLevel = new Map<
    string,
    { totalCards: number; masteredCards: number; dueCards: number }
  >();
  const languageCards: Card[] = [];

  await db.cards.each((card) => {
    let stats = countsByLevel.get(card.levelId);
    if (!stats) {
      stats = { totalCards: 0, masteredCards: 0, dueCards: 0 };
      countsByLevel.set(card.levelId, stats);
    }
    stats.totalCards += 1;
    const lastRating = latestRatingsByLevel[card.levelId]?.[card.id];
    if (isMasteredCard(card.srs, lastRating)) {
      stats.masteredCards += 1;
    }
    if (isCardDue(card.srs, loadedAt)) {
      stats.dueCards += 1;
    }
    if (card.languageId === activeLanguageId) {
      languageCards.push(card);
    }
  });

  languageCards.sort((a, b) => a.createdAt - b.createdAt);

  const [languageDayPacks, languageGrammarPoints] = await Promise.all([
    db.dayPacks.where('languageId').equals(activeLanguageId).toArray(),
    db.grammarPoints.where('languageId').equals(activeLanguageId).toArray(),
  ]);
  languageDayPacks.sort((a, b) => a.dayNumber - b.dayNumber);
  languageGrammarPoints.sort(
    (a, b) => a.order - b.order || a.createdAt - b.createdAt,
  );

  const levelSummariesByLang: Record<string, LevelSummary[]> = {};
  for (const lang of languages) {
    const langLevels = levels.filter((lv) => lv.languageId === lang.id);
    levelSummariesByLang[lang.id] = langLevels.map((level) => {
      const stats = countsByLevel.get(level.id);
      return {
        level,
        totalCards: stats?.totalCards ?? 0,
        masteredCards: stats?.masteredCards ?? 0,
        dueCards: stats?.dueCards ?? 0,
      };
    });
  }

  return {
    languages,
    levels,
    activeLanguageId,
    languageDayPacks,
    languageCards,
    languageGrammarPoints,
    levelSummariesByLang,
    latestRatingsByLevel,
    reviewLogs,
    totalReviewLogs: reviewLogs.length,
    settings,
    loadedAt,
  };
}

export function App() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<AppSnapshot | null>(null);

  const [selectedLanguageId, setSelectedLanguageId] = useState<string>('jp');
  const [selectedLevelId, setSelectedLevelId] = useState<string>('jp-n5');
  const [activeTab, setActiveTab] = useState<ActiveTab>('study');
  const [viewTransitionClass, setViewTransitionClass] =
    useState<ViewTransitionClass>('view-enter');
  const [sessionSource, setSessionSource] = useState<StudySessionSource>({ type: 'daily' });

  const { setContainer: setMainNavContainer, indicatorStyle: mainNavIndicatorStyle } =
    useSlidingIndicator<ActiveTab>(activeTab);

  const handleSelectTab = useCallback(
    (nextTab: ActiveTab) => {
      if (nextTab === activeTab) return;
      const forward = TAB_ORDER[nextTab] > TAB_ORDER[activeTab];
      setViewTransitionClass(forward ? 'view-slide-forward' : 'view-slide-backward');
      setActiveTab(nextTab);
    },
    [activeTab],
  );
  const [syncProgress, setSyncProgress] = useState<CatalogSyncProgress | null>(null);
  const [grammarSyncProgress, setGrammarSyncProgress] =
    useState<GrammarSyncProgress | null>(null);

  const selectedLanguageIdRef = useRef<string>('jp');
  const selectedLevelIdRef = useRef<string>('jp-n5');
  const snapshotReqIdRef = useRef(0);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('flashcard-sidebar-collapsed') === '1';
    } catch {
      return false;
    }
  });
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('flashcard-sidebar-collapsed', next ? '1' : '0');
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  }, []);
  const [backupOpen, setBackupOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [quickAddState, setQuickAddState] = useState<{
    open: boolean;
    dayPackId?: string;
  }>({ open: false });

  // Mount lazy drawers on first open and keep mounted so 180ms close animations finish cleanly
  const [loadedDrawers, setLoadedDrawers] = useState({
    settings: false,
    backup: false,
    bulkImport: false,
    quickAdd: false,
  });

  const openSettingsDrawer = useCallback(() => {
    setLoadedDrawers((prev) => (prev.settings ? prev : { ...prev, settings: true }));
    setSettingsOpen(true);
  }, []);

  const openBackupDrawer = useCallback(() => {
    setLoadedDrawers((prev) => (prev.backup ? prev : { ...prev, backup: true }));
    setBackupOpen(true);
  }, []);

  const openBulkImportDrawer = useCallback(() => {
    setLoadedDrawers((prev) => (prev.bulkImport ? prev : { ...prev, bulkImport: true }));
    setBulkImportOpen(true);
  }, []);

  const openQuickAddDrawer = useCallback((dayPackId?: string) => {
    setLoadedDrawers((prev) => (prev.quickAdd ? prev : { ...prev, quickAdd: true }));
    setQuickAddState({ open: true, dayPackId });
  }, []);

  const { theme, setTheme } = useTheme('kanso-light');

  const refreshData = useCallback(
    async (overrideLanguageId?: string) => {
      const reqId = ++snapshotReqIdRef.current;
      const targetLangId = overrideLanguageId ?? selectedLanguageIdRef.current;
      const next = await loadAppSnapshot(targetLangId);
      if (reqId !== snapshotReqIdRef.current) {
        return;
      }
      setSnapshot(next);
      setTheme(next.settings.theme);

      selectedLanguageIdRef.current = next.activeLanguageId;
      setSelectedLanguageId(next.activeLanguageId);
      setSelectedLevelId((prevLevelId) => {
        const langLevels = next.levels.filter((lv) => lv.languageId === next.activeLanguageId);
        const valid = langLevels.some((lv) => lv.id === prevLevelId)
          ? prevLevelId
          : (langLevels[0]?.id ?? prevLevelId);
        selectedLevelIdRef.current = valid;
        return valid;
      });
    },
    [setTheme],
  );

  const auth = useAuth({
    onSynced: async () => {
      await refreshData();
    },
  });
  const { scheduleSync } = auth;

  const handleDataMutated = useCallback(async () => {
    await refreshData();
    scheduleSync();
  }, [refreshData, scheduleSync]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await seedDatabaseIfEmpty(db);
        const initial = await loadAppSnapshot();
        if (!active) return;
        setSnapshot(initial);
        setTheme(initial.settings.theme);

        let initialLevelId = 'jp-n5';
        if (initial.languages.length > 0) {
          const firstLang = initial.languages[0]!;
          selectedLanguageIdRef.current = firstLang.id;
          setSelectedLanguageId(firstLang.id);
          const firstLevel = initial.levels.find((lv) => lv.languageId === firstLang.id);
          if (firstLevel) {
            initialLevelId = firstLevel.id;
            selectedLevelIdRef.current = firstLevel.id;
            setSelectedLevelId(firstLevel.id);
          }
        }
        setLoadError(null);
        setLoading(false);

        const reloadActiveSnapshot = () => {
          const reqId = ++snapshotReqIdRef.current;
          const langId = selectedLanguageIdRef.current;
          void loadAppSnapshot(langId).then((updated) => {
            if (
              active &&
              reqId === snapshotReqIdRef.current &&
              updated.activeLanguageId === selectedLanguageIdRef.current
            ) {
              setSnapshot(updated);
            }
          });
        };

        // Auto-sync complete open-source syllabus packs non-destructively in background
        void syncAllCatalogPacks({
          priorityLevelId: initialLevelId,
          onProgress: (progress) => {
            if (!active) return;
            setSyncProgress(progress);
          },
          onLevelSynced: (syncedLevelId) => {
            if (!active) return;
            if (
              syncedLevelId === selectedLevelIdRef.current ||
              syncedLevelId.startsWith(`${selectedLanguageIdRef.current}-`)
            ) {
              reloadActiveSnapshot();
            }
          },
        }).then((finalProgress) => {
          if (!active) return;
          setSyncProgress(finalProgress);
          reloadActiveSnapshot();
        });

        // Auto-sync grammar packs non-destructively in background
        void syncAllGrammarPacks({
          priorityLevelId: initialLevelId,
          onProgress: (progress) => {
            if (!active) return;
            setGrammarSyncProgress(progress);
          },
          onLevelSynced: (syncedLevelId) => {
            if (!active) return;
            if (
              syncedLevelId === selectedLevelIdRef.current ||
              syncedLevelId.startsWith(`${selectedLanguageIdRef.current}-`)
            ) {
              reloadActiveSnapshot();
            }
          },
        }).then((finalProgress) => {
          if (!active) return;
          setGrammarSyncProgress(finalProgress);
          if (finalProgress.addedPoints > 0) {
            reloadActiveSnapshot();
          }
        });
      } catch (err) {
        if (!active) return;
        setLoadError(
          err instanceof Error ? err.message : 'ไม่สามารถโหลดฐานข้อมูลในเครื่องได้',
        );
        setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [setTheme]);

  const settings = snapshot?.settings ?? DEFAULT_USER_SETTINGS;
  const languages = useMemo(() => snapshot?.languages ?? [], [snapshot]);
  const allLevels = useMemo(() => snapshot?.levels ?? [], [snapshot]);
  const currentLanguageDayPacks = useMemo(
    () => snapshot?.languageDayPacks ?? [],
    [snapshot],
  );
  const currentLanguageCards = useMemo(
    () => snapshot?.languageCards ?? [],
    [snapshot],
  );
  const currentLanguageGrammarPoints = useMemo(
    () => snapshot?.languageGrammarPoints ?? [],
    [snapshot],
  );
  const levelSummariesByLang = useMemo(
    () => snapshot?.levelSummariesByLang ?? {},
    [snapshot],
  );
  const latestRatingsByLevel = useMemo(
    () => snapshot?.latestRatingsByLevel ?? {},
    [snapshot],
  );
  const reviewLogs = useMemo(() => snapshot?.reviewLogs ?? [], [snapshot]);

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

  const currentLevelDayPacks = useMemo(
    () =>
      selectedLevel
        ? currentLanguageDayPacks.filter((dp) => dp.levelId === selectedLevel.id)
        : [],
    [currentLanguageDayPacks, selectedLevel],
  );

  const currentLevelCards = useMemo(
    () =>
      selectedLevel
        ? currentLanguageCards.filter((c) => c.levelId === selectedLevel.id)
        : [],
    [currentLanguageCards, selectedLevel],
  );

  const currentLevelGrammarPoints = useMemo(
    () =>
      selectedLevel
        ? currentLanguageGrammarPoints.filter((g) => g.levelId === selectedLevel.id)
        : [],
    [currentLanguageGrammarPoints, selectedLevel],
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
    if (snapshot.totalReviewLogs === 0) {
      return false;
    }
    if (!settings.lastBackupAt) return true;
    return snapshot.loadedAt - settings.lastBackupAt > SEVEN_DAYS_MS;
  }, [settings.lastBackupAt, snapshot]);

  const handleSelectLanguage = useCallback(
    (languageId: string) => {
      if (languageId === selectedLanguageIdRef.current) {
        return;
      }
      setViewTransitionClass('view-level-enter');
      selectedLanguageIdRef.current = languageId;
      setSelectedLanguageId(languageId);
      const firstLevel = allLevels.find((lv) => lv.languageId === languageId);
      if (firstLevel) {
        selectedLevelIdRef.current = firstLevel.id;
        setSelectedLevelId(firstLevel.id);
      }
      setSessionSource({ type: 'daily' });
      void refreshData(languageId);
    },
    [allLevels, refreshData],
  );

  const handleSelectLevel = useCallback(
    (languageId: string, levelId: string) => {
      setViewTransitionClass('view-level-enter');
      const changedLang = languageId !== selectedLanguageIdRef.current;
      selectedLanguageIdRef.current = languageId;
      selectedLevelIdRef.current = levelId;
      setSelectedLanguageId(languageId);
      setSelectedLevelId(levelId);
      setSessionSource({ type: 'daily' });
      if (changedLang) {
        void refreshData(languageId);
      }
    },
    [refreshData],
  );

  const handleUpdateSettings = useCallback(
    async (patch: Partial<Omit<UserSettings, 'id'>>) => {
      if (patch.theme) {
        setTheme(patch.theme);
      }
      const next = await updateSettings(patch, db);
      setSnapshot((prev) => (prev ? { ...prev, settings: next } : prev));
      scheduleSync();
    },
    [setTheme, scheduleSync],
  );

  const handleToggleTheme = useCallback(
    (originEl?: HTMLElement | null) => {
      const nextTheme: ThemeName =
        theme === 'mono-dark' ? 'kanso-light' : 'mono-dark';
      runAnimatedThemeTransition(originEl, () => {
        setTheme(nextTheme);
      });
      void handleUpdateSettings({ theme: nextTheme });
    },
    [handleUpdateSettings, setTheme, theme],
  );

  const handleUpdateLanguageVoice = useCallback(
    async (languageId: string, voiceURI: string | undefined) => {
      await updateLanguageVoice(languageId, voiceURI, db);
      await handleDataMutated();
    },
    [handleDataMutated],
  );

  const handleAddCustomLanguage = useCallback(
    async (language: Language, levels: Level[]) => {
      await addCustomLanguageAndLevels(language, levels, db);
      selectedLanguageIdRef.current = language.id;
      setSelectedLanguageId(language.id);
      if (levels[0]) {
        selectedLevelIdRef.current = levels[0].id;
        setSelectedLevelId(levels[0].id);
      }
      setSessionSource({ type: 'daily' });
      await refreshData(language.id);
      scheduleSync();
    },
    [refreshData, scheduleSync],
  );

  const handleDrillDay = useCallback((dayPackId: string, mode: 'all' | 'weak') => {
    setViewTransitionClass('view-slide-backward');
    setSessionSource({ type: 'day', dayPackId, drillMode: mode });
    setActiveTab('study');
  }, []);

  if (loading || auth.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-[var(--ink-secondary)]">
        <div className="flex items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-3 text-sm">
          <span className="inline-block h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
          <span>กำลังเตรียมคลังคำศัพท์ในเครื่อง...</span>
        </div>
      </div>
    );
  }

  if (auth.configured && !auth.user) {
    return (
      <AuthScreen
        theme={theme}
        shaderEnabled={settings.shaderEnabled ?? true}
        onToggleTheme={handleToggleTheme}
        onSignIn={auth.signIn}
        onSignUp={auth.signUp}
      />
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
    <div className="relative min-h-screen text-[var(--ink-primary)]">
      <AmbientShaderCanvas
        theme={theme}
        enabled={settings.shaderEnabled ?? true}
      />

      <div className="relative z-10 flex min-h-screen flex-col md:flex-row">
        {/* Desktop Mono Studio Sidebar */}
        <Sidebar
          languages={languages}
          selectedLanguageId={selectedLanguage.id}
          levelSummariesByLang={levelSummariesByLang}
          selectedLevelId={selectedLevel.id}
          collapsed={sidebarCollapsed}
          onToggleCollapse={handleToggleSidebar}
          onSelectLanguage={handleSelectLanguage}
          onSelectLevel={handleSelectLevel}
          onOpenSettings={openSettingsDrawer}
          needsBackupReminder={needsBackupReminder}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          userEmail={auth.user?.email}
          syncState={auth.syncState}
          onSyncNow={() => void auth.syncNow()}
          onSignOut={() => void auth.signOut()}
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
          onOpenSettings={openSettingsDrawer}
          needsBackupReminder={needsBackupReminder}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        {/* Main Content Canvas */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="px-4 pt-5 pb-3 md:px-8 md:pt-7 md:pb-4">
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-3.5 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex min-w-0 items-start gap-2.5">
                {sidebarCollapsed && (
                  <div className="liquid-glass-pill hidden shrink-0 items-center gap-0.5 rounded-[12px] p-1 md:inline-flex">
                    <button
                      type="button"
                      onClick={handleToggleSidebar}
                      aria-label="เปิดแถบภาษาและระดับ"
                      title="เปิดแถบภาษาและระดับ"
                      className="tactile-press inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
                    >
                      <IconPanelLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleToggleTheme(e.currentTarget)}
                      aria-label={theme === 'mono-dark' ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด'}
                      title={theme === 'mono-dark' ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด'}
                      className="tactile-press inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
                    >
                      {theme === 'mono-dark' ? <IconSun size={15} /> : <IconMoon size={15} />}
                    </button>
                    <button
                      type="button"
                      onClick={openSettingsDrawer}
                      aria-label="เปิดการตั้งค่า"
                      title="ตั้งค่า"
                      className="tactile-press relative inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
                    >
                      <IconSettings size={15} />
                      {needsBackupReminder && (
                        <span
                          aria-hidden="true"
                          className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[var(--action-orange)]"
                        />
                      )}
                    </button>
                  </div>
                )}

              {activeTab === 'alphabet' ? (
                <div
                  key={`alphabet-${selectedLanguage.id}`}
                  className="view-header-enter min-w-0"
                >
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[var(--ink-hint)]">
                    <span className="font-mono font-semibold text-[var(--ink-secondary)]">
                      {selectedLanguage.code}
                    </span>
                    <span>·</span>
                    <span className="text-[var(--ink-secondary)]">
                      {selectedLanguage.nativeName}
                    </span>
                  </div>
                  <h1 className="mt-0.5 truncate text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-[26px]">
                    {selectedLanguage.name}
                    <span className="ml-2.5 text-sm font-normal text-[var(--ink-secondary)]">
                      ระบบตัวอักษร สระ และตัวสะกดพื้นฐาน
                    </span>
                  </h1>
                </div>
              ) : (
                <div key={selectedLevel.id} className="view-header-enter min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[var(--ink-hint)]">
                    <span className="font-mono font-semibold text-[var(--ink-secondary)]">
                      {selectedLanguage.code}
                    </span>
                    <span>·</span>
                    <span>{selectedLanguage.name}</span>
                    <span>·</span>
                    <span className="text-[var(--ink-secondary)]">
                      {selectedLanguage.nativeName}
                    </span>
                  </div>
                  <h1 className="mt-0.5 truncate text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-[26px]">
                    {selectedLevel.label}
                    <span className="ml-2.5 text-sm font-normal text-[var(--ink-secondary)]">
                      {selectedLevel.subtitle}
                    </span>
                  </h1>
                </div>
              )}
              </div>

              {/* Apple Segmented Control with GPU Sliding Pill Indicator */}
              <nav
                ref={setMainNavContainer}
                aria-label="มุมมองหลัก"
                className="liquid-glass-pill no-scrollbar relative flex w-full max-w-full shrink-0 items-center justify-between overflow-x-auto rounded-[14px] p-[3px] [scrollbar-width:none] sm:inline-flex sm:w-auto sm:justify-start [&::-webkit-scrollbar]:hidden"
              >
              <span
                aria-hidden="true"
                className="tab-indicator"
                style={mainNavIndicatorStyle}
              />
              {(
                [
                  { id: 'study', label: 'ทบทวน', mobileLabel: 'ทบทวน', Icon: IconBookOpen },
                  {
                    id: 'days',
                    label: 'รายวัน',
                    mobileLabel: 'รายวัน',
                    Icon: IconLayers,
                  },
                  {
                    id: 'alphabet',
                    label: 'ตัวอักษร',
                    mobileLabel: 'อักษร',
                    Icon: IconAlphabet,
                  },
                  { id: 'grammar', label: 'ไวยากรณ์', mobileLabel: 'ไวยากรณ์', Icon: IconSparkles },
                  {
                    id: 'vault',
                    label: 'คลังคำศัพท์',
                    mobileLabel: 'คลังคำ',
                    Icon: IconDatabase,
                  },
                ] as const
              ).map(({ id, label, mobileLabel, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    data-tab-key={id}
                    type="button"
                    onClick={() => handleSelectTab(id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`tactile-press relative z-10 inline-flex cursor-pointer items-center justify-center gap-1 rounded-[var(--radius-sm)] border border-transparent px-1.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:gap-1.5 sm:px-3 ${
                      isActive
                        ? 'text-[var(--ink-primary)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <Icon size={14} className="hidden sm:inline-block" />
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
            </nav>
          </div>
        </header>

        {syncProgress?.status === 'syncing' && syncProgress.totalLevels > 0 && (
          <div
            role="status"
            aria-live="polite"
            className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-4 py-2 md:px-8"
          >
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs text-[var(--ink-secondary)] tabular-nums">
                กำลังซิงก์คลังคำศัพท์ครบทุกระดับลงเครื่อง · {syncProgress.completedLevels}/
                {syncProgress.totalLevels} ระดับ
                {syncProgress.addedCards > 0
                  ? ` (+${syncProgress.addedCards.toLocaleString()} คำ)`
                  : ''}
              </span>
              <div className="w-full sm:w-44">
                <ProgressBar
                  value={(syncProgress.completedLevels / syncProgress.totalLevels) * 100}
                  size="hairline"
                  tone="accent"
                  label="ความคืบหน้าการซิงก์คลังคำศัพท์"
                />
              </div>
            </div>
          </div>
        )}

        {syncProgress?.status !== 'syncing' &&
          grammarSyncProgress?.status === 'syncing' &&
          grammarSyncProgress.totalLevels > 0 && (
            <div
              role="status"
              aria-live="polite"
              className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-4 py-2 md:px-8"
            >
              <div className="mx-auto flex w-full max-w-5xl flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs text-[var(--ink-secondary)] tabular-nums">
                  กำลังซิงก์คลังไวยากรณ์ลงเครื่อง · {grammarSyncProgress.completedLevels}/
                  {grammarSyncProgress.totalLevels} ระดับ
                  {grammarSyncProgress.addedPoints > 0
                    ? ` (+${grammarSyncProgress.addedPoints.toLocaleString()} หัวข้อ)`
                    : ''}
                </span>
                <div className="w-full sm:w-44">
                  <ProgressBar
                    value={
                      (grammarSyncProgress.completedLevels /
                        grammarSyncProgress.totalLevels) *
                      100
                    }
                    size="hairline"
                    tone="accent"
                    label="ความคืบหน้าการซิงก์คลังไวยากรณ์"
                  />
                </div>
              </div>
            </div>
          )}

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 md:px-8 md:py-7">
          <div key={`${activeTab}-${selectedLevel.id}`} className={viewTransitionClass}>
            {activeTab === 'study' && (
              <StudyWorkspace
                language={selectedLanguage}
                level={selectedLevel}
                dayPacks={currentLevelDayPacks}
                levelCards={currentLevelCards}
                latestRatings={currentLevelRatings}
                reviewLogs={reviewLogs}
                settings={settings}
                sessionSource={sessionSource}
                onClearDaySession={() => setSessionSource({ type: 'daily' })}
                onSelectDayPacksView={() => handleSelectTab('days')}
                onSelectNextLevel={
                  nextLevel
                    ? () => handleSelectLevel(selectedLanguage.id, nextLevel.id)
                    : undefined
                }
                onDataMutated={handleDataMutated}
                onUpdateSettings={handleUpdateSettings}
              />
            )}

            {activeTab === 'days' && (
              <Suspense
                fallback={
                  <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-10 text-center text-sm text-[var(--ink-secondary)]">
                    กำลังโหลดชุดคำศัพท์รายวัน...
                  </div>
                }
              >
                <DayPackGrid
                  language={selectedLanguage}
                  level={selectedLevel}
                  dayPacks={currentLevelDayPacks}
                  levelCards={currentLevelCards}
                  latestRatings={currentLevelRatings}
                  onDrillDay={handleDrillDay}
                  onOpenQuickAdd={openQuickAddDrawer}
                  onOpenBulkImport={openBulkImportDrawer}
                  onDataMutated={handleDataMutated}
                />
              </Suspense>
            )}

            {activeTab === 'alphabet' && (
              <Suspense
                fallback={
                  <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-10 text-center text-sm text-[var(--ink-secondary)]">
                    กำลังโหลดตารางตัวอักษรและสระ...
                  </div>
                }
              >
                <AlphabetWorkspace language={selectedLanguage} />
              </Suspense>
            )}

            {activeTab === 'grammar' && (
              <Suspense
                fallback={
                  <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-10 text-center text-sm text-[var(--ink-secondary)]">
                    กำลังโหลดคลังไวยากรณ์...
                  </div>
                }
              >
                <GrammarWorkspace
                  language={selectedLanguage}
                  level={selectedLevel}
                  grammarPoints={currentLevelGrammarPoints}
                  onDataMutated={handleDataMutated}
                />
              </Suspense>
            )}

            {activeTab === 'vault' && (
              <Suspense
                fallback={
                  <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-10 text-center text-sm text-[var(--ink-secondary)]">
                    กำลังโหลดคลังคำศัพท์...
                  </div>
                }
              >
                <WordVaultView
                  language={selectedLanguage}
                  levels={currentLanguageLevels}
                  selectedLevel={selectedLevel}
                  allLanguageCards={currentLanguageCards}
                  allLanguageDayPacks={currentLanguageDayPacks}
                  latestRatingsByLevel={latestRatingsByLevel}
                  onOpenQuickAdd={openQuickAddDrawer}
                  onOpenBulkImport={openBulkImportDrawer}
                  onDataMutated={handleDataMutated}
                />
              </Suspense>
            )}
          </div>
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="ภาษาและระดับทั้งหมด"
        subtitle="เลือกภาษา ระดับ หรือเปิดการตั้งค่า"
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
                openSettingsDrawer();
              }}
              aria-label={
                needsBackupReminder
                  ? 'ตั้งค่าแอป เสียงอ่าน และธีม (แนะนำให้สำรองข้อมูล)'
                  : 'ตั้งค่าแอป เสียงอ่าน และธีม'
              }
              className="tactile-press flex cursor-pointer items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm font-medium text-[var(--ink-primary)]"
            >
              <span className="inline-flex items-center gap-2">
                <IconSettings size={16} />
                <span>ตั้งค่าแอป เสียงอ่าน และธีม</span>
              </span>
              {needsBackupReminder && (
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full bg-[var(--action-orange)]"
                />
              )}
            </button>
          </div>
        </div>
      </Drawer>

      {/* Feature Drawers (lazy-loaded on first open, kept mounted for smooth exit motion) */}
      <Suspense fallback={null}>
        {loadedDrawers.quickAdd && (
          <QuickAddDrawer
            open={quickAddState.open}
            onClose={() => setQuickAddState({ open: false })}
            language={selectedLanguage}
            levels={currentLanguageLevels}
            defaultLevelId={selectedLevel.id}
            dayPacksByLevel={dayPacksByLevel}
            defaultDayPackId={quickAddState.dayPackId}
            wordsPerDayPack={settings.wordsPerDayPack}
            onCreated={handleDataMutated}
          />
        )}

        {loadedDrawers.bulkImport && (
          <BulkImportDrawer
            open={bulkImportOpen}
            onClose={() => setBulkImportOpen(false)}
            language={selectedLanguage}
            level={selectedLevel}
            existingDayPacks={currentLevelDayPacks}
            existingCardCountsByPackId={currentLevelCardCountsByPackId}
            wordsPerDayPack={settings.wordsPerDayPack}
            onImported={handleDataMutated}
          />
        )}

        {loadedDrawers.backup && (
          <BackupDrawer
            open={backupOpen}
            onClose={() => setBackupOpen(false)}
            currentLevel={selectedLevel}
            currentLevelCards={currentLevelCards}
            lastBackupAt={settings.lastBackupAt}
            onRestored={handleDataMutated}
            onExported={handleDataMutated}
          />
        )}

        {loadedDrawers.settings && (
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
              openBackupDrawer();
            }}
            userEmail={auth.user?.email}
            syncState={auth.syncState}
            lastSyncedAt={auth.lastSyncedAt}
            syncError={auth.syncError}
            onSyncNow={() => void auth.syncNow()}
            onSignOut={() => {
              setSettingsOpen(false);
              void auth.signOut();
            }}
          />
        )}
      </Suspense>
      </div>
    </div>
  );
}
