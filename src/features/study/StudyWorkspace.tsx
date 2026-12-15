import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  IconAlertCircle,
  IconBookOpen,
  IconCheck,
  IconChevronRight,
  IconEye,
  IconEyeOff,
  IconHeadphones,
  IconKeyboard,
  IconLayers,
  IconRotateCw,
  IconShuffle,
  IconSwap,
  IconTarget,
} from '@/components/Icons';
import { ProgressBar } from '@/components/ProgressBar';
import { StudyStatsBar } from '@/components/StudyStatsBar';
import {
  buildDailyRoutineQueue,
  buildDrillDayQueue,
  shuffleItems,
} from '@/domain/queue';
import { computeStudyStats } from '@/domain/stats';
import type {
  Card,
  DailyRoutineQueue,
  DayPack,
  Language,
  Level,
  RatingValue,
  ReviewLog,
  StudyMode,
  UndoSnapshot,
  UserSettings,
} from '@/domain/types';
import { useAudioTts } from '@/hooks/useAudioTts';
import { useKeyboardStudy } from '@/hooks/useKeyboardStudy';
import { useSlidingIndicator } from '@/hooks/useSlidingIndicator';
import {
  commitReview,
  toggleCardBookmark,
  undoReview,
  updateCardNote,
} from '@/storage/repositories';
import { Flashcard3D } from './Flashcard3D';
import { ListeningRecallCard } from './ListeningRecallCard';
import { RatingBar } from './RatingBar';
import { SessionComplete } from './SessionComplete';
import { TypingRecallCard } from './TypingRecallCard';

export type StudySessionSource =
  | { type: 'daily' }
  | { type: 'day'; dayPackId: string; drillMode: 'all' | 'weak' };

export interface StudyWorkspaceProps {
  language: Language;
  level: Level;
  dayPacks: DayPack[];
  levelCards: Card[];
  latestRatings: Record<string, RatingValue>;
  reviewLogs?: ReviewLog[];
  settings: UserSettings;
  sessionSource: StudySessionSource;
  onClearDaySession: () => void;
  onSelectDayPacksView: () => void;
  onSelectNextLevel?: () => void;
  onDataMutated: () => Promise<void>;
  onUpdateSettings: (patch: Partial<Omit<UserSettings, 'id'>>) => Promise<void>;
}

interface SessionUndoEntry {
  snapshot: UndoSnapshot;
  rating: RatingValue;
  index: number;
}

interface SessionState {
  locked: boolean;
  cardIds: string[];
  currentIndex: number;
  ratingCounts: Record<RatingValue, number>;
  undoStack: SessionUndoEntry[];
  backlogWarning: boolean;
  totalDueReviewsAvailable: number;
  dueReviewCount: number;
  newCardCount: number;
}

type DeckMotion = 'idle' | 'exit' | 'enter' | 'undo';

const EMPTY_RATING_COUNTS: Record<RatingValue, number> = {
  1: 0,
  2: 0,
  3: 0,
  4: 0,
};

const STUDY_MODE_ORDER: Record<StudyMode, number> = {
  flip: 0,
  type: 1,
  listen: 2,
};

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function buildQueueForSource(
  source: StudySessionSource,
  levelCards: Card[],
  dayPacks: DayPack[],
  latestRatings: Record<string, RatingValue>,
  settings: UserSettings,
): {
  cards: Card[];
  dailyMeta: DailyRoutineQueue | null;
} {
  if (source.type === 'daily') {
    const daily = buildDailyRoutineQueue({
      levelCards,
      dayPacks,
      maxReviewsPerDay: settings.maxReviewsPerDay,
      maxNewPerDay: settings.maxNewPerDay,
    });
    return { cards: daily.cards, dailyMeta: daily };
  }

  const dayCards = levelCards.filter((card) => card.dayPackId === source.dayPackId);
  const cards = buildDrillDayQueue({
    dayCards,
    mode: source.drillMode,
    lastRatingByCardId: latestRatings,
  });
  return { cards, dailyMeta: null };
}

function createInitialSession(
  cards: Card[],
  dailyMeta: DailyRoutineQueue | null,
): SessionState {
  return {
    locked: cards.length > 0,
    cardIds: cards.map((c) => c.id),
    currentIndex: 0,
    ratingCounts: { ...EMPTY_RATING_COUNTS },
    undoStack: [],
    backlogWarning: dailyMeta?.backlogWarning ?? false,
    totalDueReviewsAvailable: dailyMeta?.totalDueReviewsAvailable ?? 0,
    dueReviewCount: dailyMeta?.dueReviewCount ?? 0,
    newCardCount: dailyMeta?.newCardCount ?? 0,
  };
}

interface StudySessionInnerProps extends StudyWorkspaceProps {
  studyMode: StudyMode;
  showReading: boolean;
  onChangeStudyMode: (mode: StudyMode) => void;
  onToggleReading: () => void;
  onStartLocalDayPractice: (dayPackId: string) => void;
  isLocalPractice: boolean;
  onReloadFreshQueue: () => void;
}

function StudySessionInner({
  language,
  level,
  dayPacks,
  levelCards,
  latestRatings,
  reviewLogs,
  settings,
  sessionSource,
  onClearDaySession,
  onSelectDayPacksView,
  onSelectNextLevel,
  onDataMutated,
  onUpdateSettings,
  studyMode,
  showReading,
  onChangeStudyMode,
  onToggleReading,
  onStartLocalDayPractice,
  isLocalPractice,
  onReloadFreshQueue,
}: StudySessionInnerProps) {
  const audio = useAudioTts();
  const { setContainer: setModeContainer, indicatorStyle: modeIndicatorStyle } =
    useSlidingIndicator<StudyMode>(studyMode);

  const stats = useMemo(
    () => computeStudyStats(reviewLogs ?? []),
    [reviewLogs],
  );

  const liveQueue = useMemo(
    () =>
      buildQueueForSource(
        sessionSource,
        levelCards,
        dayPacks,
        latestRatings,
        settings,
      ),
    [sessionSource, levelCards, dayPacks, latestRatings, settings],
  );

  const [session, setSession] = useState<SessionState>(() =>
    createInitialSession(liveQueue.cards, liveQueue.dailyMeta),
  );
  const [isFlipped, setIsFlipped] = useState(false);
  const [typingRevealed, setTypingRevealed] = useState(false);
  const [typingRecommendedRating, setTypingRecommendedRating] =
    useState<RatingValue | null>(null);
  const [listenRevealed, setListenRevealed] = useState(false);
  const [modeSlideDir, setModeSlideDir] = useState<'forward' | 'backward'>('forward');
  const [deckMotion, setDeckMotion] = useState<DeckMotion>('idle');
  const [isCommitting, setIsCommitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [repeatNonce, setRepeatNonce] = useState(0);
  const [isShuffled, setIsShuffled] = useState(false);

  const motionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (motionTimerRef.current !== null) {
        window.clearTimeout(motionTimerRef.current);
      }
    };
  }, []);

  const cardsById = useMemo(() => {
    const map = new Map<string, Card>();
    for (const card of levelCards) {
      map.set(card.id, card);
    }
    return map;
  }, [levelCards]);

  const dayPacksById = useMemo(() => {
    const map = new Map<string, DayPack>();
    for (const pack of dayPacks) {
      map.set(pack.id, pack);
    }
    return map;
  }, [dayPacks]);

  // If the session mounted with 0 cards (e.g., before import/seed) and liveQueue now has cards,
  // expose liveQueue until the first review locks the session order.
  const effectiveCardIds = useMemo(() => {
    const baseIds = session.locked
      ? session.cardIds
      : liveQueue.cards.map((c) => c.id);
    return baseIds.filter((id) => cardsById.has(id));
  }, [session.locked, session.cardIds, liveQueue.cards, cardsById]);

  const effectiveBacklogWarning = session.locked
    ? session.backlogWarning
    : (liveQueue.dailyMeta?.backlogWarning ?? false);
  const effectiveTotalDueAvailable = session.locked
    ? session.totalDueReviewsAvailable
    : (liveQueue.dailyMeta?.totalDueReviewsAvailable ?? 0);
  const effectiveDueCount = session.locked
    ? session.dueReviewCount
    : (liveQueue.dailyMeta?.dueReviewCount ?? 0);
  const effectiveNewCount = session.locked
    ? session.newCardCount
    : (liveQueue.dailyMeta?.newCardCount ?? 0);

  const totalCount = effectiveCardIds.length;
  const currentCardId =
    session.currentIndex < totalCount
      ? effectiveCardIds[session.currentIndex]
      : undefined;
  const currentCard = currentCardId ? cardsById.get(currentCardId) : undefined;

  const isSessionComplete = totalCount > 0 && session.currentIndex >= totalCount;
  const isEmptyQueue = totalCount === 0;
  const reviewedCount =
    session.ratingCounts[1] +
    session.ratingCounts[2] +
    session.ratingCounts[3] +
    session.ratingCounts[4];
  const canUndo = session.undoStack.length > 0;

  const activeDayPack =
    sessionSource.type === 'day'
      ? dayPacksById.get(sessionSource.dayPackId)
      : undefined;

  const firstDayPackWithCards = useMemo(() => {
    const sorted = [...dayPacks].sort((a, b) => a.dayNumber - b.dayNumber);
    return sorted.find((pack) =>
      levelCards.some((card) => card.dayPackId === pack.id),
    );
  }, [dayPacks, levelCards]);

  const sourceTag = useMemo(() => {
    if (!currentCard) {
      return level.label;
    }
    const pack = dayPacksById.get(currentCard.dayPackId);
    if (pack) {
      return `${level.label} · Day ${pack.dayNumber}`;
    }
    return level.label;
  }, [currentCard, dayPacksById, level.label]);

  const sessionSourceLabel = useMemo(() => {
    if (sessionSource.type === 'daily') {
      return `คิวประจำวัน · ${level.label}`;
    }
    const dayLabel = activeDayPack ? `Day ${activeDayPack.dayNumber}` : 'ชุดรายวัน';
    if (isLocalPractice) {
      return `ฝึกอิสระ ${dayLabel}`;
    }
    return `ฝึก ${dayLabel} · ${
      sessionSource.drillMode === 'weak' ? 'คำที่ยังไม่แม่น' : 'ทั้งชุด'
    }`;
  }, [sessionSource, level.label, activeDayPack, isLocalPractice]);

  const speakText = useCallback(
    (text: string, rate: 1 | 0.7 = 1) => {
      audio.speak(text, language.ttsLang, {
        rate,
        voiceURI: language.preferredVoiceURI,
      });
    },
    [audio, language.ttsLang, language.preferredVoiceURI],
  );

  const handleReplayAudio = useCallback(() => {
    if (!currentCard || !audio.isSupported) {
      return;
    }
    speakText(currentCard.word, 1);
  }, [currentCard, audio.isSupported, speakText]);

  const handleFlip = useCallback(() => {
    if (!currentCard || isCommitting) {
      return;
    }
    setIsFlipped((prev) => {
      const next = !prev;
      if (next && settings.autoPlayAudio && audio.isSupported) {
        speakText(currentCard.word, 1);
      }
      return next;
    });
  }, [currentCard, isCommitting, settings.autoPlayAudio, audio.isSupported, speakText]);

  const handleTypingRevealedChange = useCallback(
    (revealed: boolean, recommended: RatingValue | null) => {
      setTypingRevealed(revealed);
      setTypingRecommendedRating(recommended);
      if (revealed && settings.autoPlayAudio && audio.isSupported && currentCard) {
        speakText(currentCard.word, 1);
      }
    },
    [settings.autoPlayAudio, audio.isSupported, currentCard, speakText],
  );

  const handleToggleBookmark = useCallback(async () => {
    if (!currentCard) {
      return;
    }
    try {
      await toggleCardBookmark(currentCard.id);
      await onDataMutated();
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? `ปักหมุดไม่สำเร็จ: ${err.message}`
          : 'ไม่สามารถเปลี่ยนสถานะปักหมุดได้',
      );
    }
  }, [currentCard, onDataMutated]);

  const handleSaveNote = useCallback(
    async (note: string) => {
      if (!currentCard) {
        return;
      }
      try {
        await updateCardNote(currentCard.id, note);
        await onDataMutated();
      } catch (err) {
        setErrorMessage(
          err instanceof Error
            ? `บันทึกโน้ตไม่สำเร็จ: ${err.message}`
            : 'ไม่สามารถบันทึกโน้ตช่วยจำได้',
        );
      }
    },
    [currentCard, onDataMutated],
  );

  const handleSwitchMode = (nextMode: StudyMode) => {
    if (nextMode === studyMode) {
      return;
    }
    audio.stop();
    setModeSlideDir(
      STUDY_MODE_ORDER[nextMode] >= STUDY_MODE_ORDER[studyMode]
        ? 'forward'
        : 'backward',
    );
    setIsFlipped(false);
    setTypingRevealed(false);
    setTypingRecommendedRating(null);
    setListenRevealed(false);
    onChangeStudyMode(nextMode);
  };

  const handleToggleDirection = () => {
    const nextDirection =
      settings.studyDirection === 'word-first' ? 'meaning-first' : 'word-first';
    audio.stop();
    setIsFlipped(false);
    setTypingRevealed(false);
    setTypingRecommendedRating(null);
    setListenRevealed(false);
    void onUpdateSettings({ studyDirection: nextDirection });
  };

  const scheduleMotionReset = useCallback((durationMs: number) => {
    if (motionTimerRef.current !== null) {
      window.clearTimeout(motionTimerRef.current);
    }
    motionTimerRef.current = window.setTimeout(() => {
      setDeckMotion('idle');
      motionTimerRef.current = null;
    }, durationMs);
  }, []);

  const handleRate = useCallback(
    async (rating: RatingValue) => {
      if (!currentCard || isCommitting) {
        return;
      }

      setIsCommitting(true);
      setErrorMessage(null);
      audio.stop();

      const exitDelayMs = prefersReducedMotion() ? 0 : 130;
      if (exitDelayMs > 0) {
        setDeckMotion('exit');
      }

      try {
        const [result] = await Promise.all([
          commitReview({
            cardId: currentCard.id,
            rating,
            mode: studyMode,
          }),
          exitDelayMs > 0
            ? new Promise<void>((resolve) => {
                window.setTimeout(resolve, exitDelayMs);
              })
            : Promise.resolve(),
        ]);

        const lockedIds = effectiveCardIds;
        const ratedIndex = session.currentIndex;

        setSession((prev) => ({
          ...prev,
          locked: true,
          cardIds: lockedIds,
          currentIndex: prev.currentIndex + 1,
          ratingCounts: {
            ...prev.ratingCounts,
            [rating]: prev.ratingCounts[rating] + 1,
          },
          undoStack: [
            ...prev.undoStack,
            {
              snapshot: result.undoSnapshot,
              rating,
              index: ratedIndex,
            },
          ],
          backlogWarning: effectiveBacklogWarning,
          totalDueReviewsAvailable: effectiveTotalDueAvailable,
          dueReviewCount: effectiveDueCount,
          newCardCount: effectiveNewCount,
        }));

        setIsFlipped(false);
        setTypingRevealed(false);
        setTypingRecommendedRating(null);
        setListenRevealed(false);

        if (!prefersReducedMotion()) {
          setDeckMotion('enter');
          scheduleMotionReset(250);
        } else {
          setDeckMotion('idle');
        }

        await onDataMutated();
      } catch (err) {
        setDeckMotion('idle');
        setErrorMessage(
          err instanceof Error
            ? `บันทึกผลไม่สำเร็จ: ${err.message}`
            : 'ไม่สามารถบันทึกผลการทบทวนได้ กรุณาลองใหม่',
        );
      } finally {
        setIsCommitting(false);
      }
    },
    [
      currentCard,
      isCommitting,
      audio,
      studyMode,
      effectiveCardIds,
      session.currentIndex,
      effectiveBacklogWarning,
      effectiveTotalDueAvailable,
      effectiveDueCount,
      effectiveNewCount,
      scheduleMotionReset,
      onDataMutated,
    ],
  );

  const handleUndo = useCallback(async () => {
    if (isCommitting || session.undoStack.length === 0) {
      return;
    }

    const lastEntry = session.undoStack[session.undoStack.length - 1];
    if (!lastEntry) {
      return;
    }

    setIsCommitting(true);
    setErrorMessage(null);
    audio.stop();

    try {
      await undoReview(lastEntry.snapshot);

      setSession((prev) => {
        const nextStack = prev.undoStack.slice(0, -1);
        return {
          ...prev,
          currentIndex: lastEntry.index,
          ratingCounts: {
            ...prev.ratingCounts,
            [lastEntry.rating]: Math.max(0, prev.ratingCounts[lastEntry.rating] - 1),
          },
          undoStack: nextStack,
        };
      });

      setIsFlipped(false);
      setTypingRevealed(false);
      setTypingRecommendedRating(null);
      setListenRevealed(false);

      if (!prefersReducedMotion()) {
        setDeckMotion('undo');
        scheduleMotionReset(250);
      } else {
        setDeckMotion('idle');
      }

      await onDataMutated();
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? `ย้อนกลับไม่สำเร็จ: ${err.message}`
          : 'ไม่สามารถย้อนกลับใบล่าสุดได้ กรุณาลองใหม่',
      );
    } finally {
      setIsCommitting(false);
    }
  }, [isCommitting, session.undoStack, audio, scheduleMotionReset, onDataMutated]);

  const handleRepeatSession = () => {
    audio.stop();
    setErrorMessage(null);
    setIsFlipped(false);
    setTypingRevealed(false);
    setTypingRecommendedRating(null);
    setListenRevealed(false);
    setDeckMotion('idle');
    setRepeatNonce((n) => n + 1);
    setSession((prev) => ({
      ...prev,
      locked: effectiveCardIds.length > 0,
      cardIds: effectiveCardIds,
      currentIndex: 0,
      ratingCounts: { ...EMPTY_RATING_COUNTS },
      undoStack: [],
    }));
  };

  const handleShuffleDeck = () => {
    if (effectiveCardIds.length < 2 || isCommitting) {
      return;
    }
    audio.stop();
    setErrorMessage(null);
    setIsFlipped(false);
    setTypingRevealed(false);
    setTypingRecommendedRating(null);
    setListenRevealed(false);
    setDeckMotion('enter');
    scheduleMotionReset(250);
    setIsShuffled(true);
    setRepeatNonce((n) => n + 1);

    setSession((prev) => {
      const prefix = effectiveCardIds.slice(0, prev.currentIndex);
      const remaining = effectiveCardIds.slice(prev.currentIndex);
      const shuffledRemaining = shuffleItems(remaining);
      return {
        ...prev,
        locked: true,
        cardIds: [...prefix, ...shuffledRemaining],
        backlogWarning: effectiveBacklogWarning,
        totalDueReviewsAvailable: effectiveTotalDueAvailable,
        dueReviewCount: effectiveDueCount,
        newCardCount: effectiveNewCount,
      };
    });
  };

  const handleShuffleRepeatSession = () => {
    audio.stop();
    setErrorMessage(null);
    setIsFlipped(false);
    setTypingRevealed(false);
    setTypingRecommendedRating(null);
    setListenRevealed(false);
    setDeckMotion('idle');
    setIsShuffled(true);
    setRepeatNonce((n) => n + 1);
    setSession((prev) => ({
      ...prev,
      locked: effectiveCardIds.length > 0,
      cardIds: shuffleItems(effectiveCardIds),
      currentIndex: 0,
      ratingCounts: { ...EMPTY_RATING_COUNTS },
      undoStack: [],
    }));
  };

  const isAnswerVisible =
    studyMode === 'flip'
      ? isFlipped
      : studyMode === 'type'
        ? typingRevealed
        : listenRevealed;

  useKeyboardStudy({
    enabled: (Boolean(currentCard) || (isSessionComplete && canUndo)) && !isCommitting,
    isFlipped: Boolean(currentCard) && isAnswerVisible,
    mode: studyMode === 'listen' ? 'flip' : studyMode,
    canUndo,
    onFlip: () => {
      if (!currentCard) {
        return;
      }
      if (studyMode === 'flip') {
        handleFlip();
      } else if (studyMode === 'listen' && !listenRevealed) {
        setListenRevealed(true);
      }
    },
    onRate: (rating) => {
      if (currentCard && isAnswerVisible) {
        void handleRate(rating);
      }
    },
    onReplayAudio: () => {
      if (currentCard) {
        handleReplayAudio();
      }
    },
    onUndo: () => {
      if (canUndo) {
        void handleUndo();
      }
    },
  });

  const progressPercent =
    totalCount > 0 ? (Math.min(session.currentIndex, totalCount) / totalCount) * 100 : 0;

  const deckMotionClass =
    deckMotion === 'exit'
      ? 'deck-exit'
      : deckMotion === 'enter'
        ? 'deck-enter'
        : deckMotion === 'undo'
          ? 'deck-enter-undo'
          : '';

  const remainingDailyAfterComplete =
    isSessionComplete && sessionSource.type === 'daily' ? liveQueue.cards.length : 0;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      {/* Calm Liquid Glass Study Stats Bar */}
      <StudyStatsBar stats={stats} />

      {/* Quiet Studio Control Strip (borderless so the flashcard stays the focal hero) */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Session source pill */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium ${
                sessionSource.type === 'day'
                  ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-primary)]'
              }`}
            >
              {sessionSource.type === 'day' ? (
                <IconTarget size={14} />
              ) : (
                <IconBookOpen size={14} />
              )}
              <span>{sessionSourceLabel}</span>
            </span>

            {sessionSource.type === 'daily' && totalCount > 0 && (
              <span className="text-xs text-[var(--ink-hint)] tabular-nums">
                ทบทวน {effectiveDueCount} · ใหม่ {effectiveNewCount}
              </span>
            )}

            {sessionSource.type === 'day' && (
              <button
                type="button"
                onClick={onClearDaySession}
                className="tactile-press inline-flex min-h-[28px] items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
              >
                กลับคิวประจำวัน
              </button>
            )}
          </div>

          {/* Progress counter */}
          {totalCount > 0 && (
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
              <span>
                {isSessionComplete
                  ? `${totalCount} / ${totalCount}`
                  : `${session.currentIndex + 1} / ${totalCount}`}
              </span>
            </div>
          )}
        </div>

        {/* Mode, Direction, Reading controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2.5">
          {/* Mode segmented switch with Apple sliding pill */}
          <div
            ref={setModeContainer}
            role="group"
            aria-label="โหมดการเรียน"
            className="relative inline-flex rounded-[11px] bg-[var(--bg-seg)] p-[3px]"
          >
            <span
              aria-hidden="true"
              className="tab-indicator"
              style={modeIndicatorStyle}
            />
            <button
              data-tab-key="flip"
              type="button"
              onClick={() => handleSwitchMode('flip')}
              aria-pressed={studyMode === 'flip'}
              className={`relative z-10 inline-flex min-h-[28px] cursor-pointer items-center gap-1.5 rounded-[calc(var(--radius-sm)-2px)] px-2.5 py-1 text-xs font-medium transition-colors ${
                studyMode === 'flip'
                  ? 'text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <IconRotateCw size={14} />
              <span>พลิกการ์ด</span>
            </button>
            <button
              data-tab-key="type"
              type="button"
              onClick={() => handleSwitchMode('type')}
              aria-pressed={studyMode === 'type'}
              className={`relative z-10 inline-flex min-h-[28px] cursor-pointer items-center gap-1.5 rounded-[calc(var(--radius-sm)-2px)] px-2.5 py-1 text-xs font-medium transition-colors ${
                studyMode === 'type'
                  ? 'text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <IconKeyboard size={14} />
              <span>ฝึกพิมพ์ตอบ</span>
            </button>
            <button
              data-tab-key="listen"
              type="button"
              onClick={() => handleSwitchMode('listen')}
              aria-pressed={studyMode === 'listen'}
              className={`relative z-10 inline-flex min-h-[28px] cursor-pointer items-center gap-1.5 rounded-[calc(var(--radius-sm)-2px)] px-2.5 py-1 text-xs font-medium transition-colors ${
                studyMode === 'listen'
                  ? 'text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <IconHeadphones size={14} />
              <span>ฝึกฟัง</span>
            </button>
          </div>

          {/* Direction + Reading toggles */}
          <div className="flex flex-wrap items-center gap-2">
            {studyMode !== 'listen' && (
              <button
                type="button"
                onClick={handleToggleDirection}
                title="สลับทิศทางการทบทวน"
                className="tactile-press inline-flex min-h-[32px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
              >
                <IconSwap size={14} />
                <span>
                  {settings.studyDirection === 'word-first'
                    ? 'Word → Meaning'
                    : 'Meaning → Word'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleReading}
              aria-pressed={showReading}
              className="tactile-press inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
            >
              {showReading ? <IconEyeOff size={14} /> : <IconEye size={14} />}
              <span>{showReading ? 'ซ่อนคำอ่าน' : 'แสดงคำอ่าน'}</span>
            </button>

            {totalCount > 1 && !isSessionComplete && (
              <button
                type="button"
                onClick={handleShuffleDeck}
                disabled={isCommitting || totalCount - session.currentIndex < 2}
                aria-pressed={isShuffled}
                title="สุ่มลำดับคำศัพท์ที่เหลือในชุดนี้เพื่อทดสอบความจำจริง"
                className={`tactile-press inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                  isShuffled
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <IconShuffle size={14} />
                <span>{isShuffled ? 'สุ่มใหม่' : 'สุ่มคำ'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Hairline session progress bar */}
        {totalCount > 0 && (
          <ProgressBar
            value={progressPercent}
            size="hairline"
            tone={isSessionComplete ? 'good' : 'accent'}
            label="ความคืบหน้าการทบทวนรอบนี้"
          />
        )}
      </div>

      {/* Gentle Backlog Warning Notice */}
      {sessionSource.type === 'daily' &&
        effectiveBacklogWarning &&
        !isSessionComplete && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-[var(--radius-md)] border px-3.5 py-2.5 text-xs leading-relaxed"
            style={{
              color: 'var(--status-hard-fg)',
              backgroundColor: 'var(--status-hard-bg)',
              borderColor: 'var(--status-hard-border)',
            }}
          >
            <IconAlertCircle size={15} className="mt-0.5 shrink-0" />
            <span className="tabular-nums">
              มีคำค้างทบทวน {effectiveTotalDueAvailable} คำ — ระบบจำกัดรอบนี้ไม่เกิน{' '}
              {settings.maxReviewsPerDay} คำเพื่อไม่ให้ล้า
            </span>
          </div>
        )}

      {/* Error banner */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border px-3.5 py-2.5 text-xs font-medium"
          style={{
            color: 'var(--status-again-fg)',
            backgroundColor: 'var(--status-again-bg)',
            borderColor: 'var(--status-again-border)',
          }}
        >
          <span className="flex items-center gap-2">
            <IconAlertCircle size={15} />
            <span>{errorMessage}</span>
          </span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="underline hover:opacity-80"
          >
            ปิด
          </button>
        </div>
      )}

      {/* Main Study Stage */}
      {isEmptyQueue ? (
        <section
          aria-label="ไม่มีการ์ดในคิว"
          className="liquid-glass-card flex flex-col items-center gap-4 rounded-[var(--radius-lg)] px-6 py-10 text-center sm:py-12"
        >
          <span
            className="inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] border"
            style={{
              color:
                levelCards.length === 0
                  ? 'var(--ink-secondary)'
                  : 'var(--status-good-fg)',
              backgroundColor:
                levelCards.length === 0
                  ? 'var(--bg-surface-alt)'
                  : 'var(--status-good-bg)',
              borderColor:
                levelCards.length === 0
                  ? 'var(--border-hairline)'
                  : 'var(--status-good-border)',
            }}
          >
            {levelCards.length === 0 ? (
              <IconLayers size={22} />
            ) : (
              <IconCheck size={22} />
            )}
          </span>

          <div className="space-y-1.5">
            <h2 className="m-0 text-lg font-semibold text-[var(--ink-primary)] sm:text-xl">
              {levelCards.length === 0
                ? `ยังไม่มีคำศัพท์ในระดับ ${level.label}`
                : sessionSource.type === 'day' && sessionSource.drillMode === 'weak'
                  ? `แม่นครบทุกคำใน ${activeDayPack ? `Day ${activeDayPack.dayNumber}` : 'ชุดนี้'} แล้ว`
                  : `เคลียร์คิวประจำวันของ ${level.label} ครบแล้ว`}
            </h2>
            <p className="measure-prose mx-auto m-0 text-sm text-[var(--ink-secondary)]">
              {levelCards.length === 0
                ? 'เปิดหน้าชุดรายวัน (Day Packs) เพื่อเพิ่มคำศัพท์ใหม่หรือนำเข้าชุดคำศัพท์จาก TSV/CSV'
                : sessionSource.type === 'day' && sessionSource.drillMode === 'weak'
                  ? 'ไม่มีคำที่ต้องซ่อมในชุดนี้ คุณสามารถฝึกทั้งชุดซ้ำหรือกลับไปทำคิวประจำวันได้'
                  : 'ยังไม่มีคำศัพท์ถึงกำหนดทบทวนในตอนนี้ คุณสามารถเลือกฝึกชุดรายวัน (Day Packs) เพื่อย้ำความจำเพิ่มเติมได้'}
            </p>
          </div>

          <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onSelectDayPacksView}
              className="tactile-press inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-4 py-2 text-sm font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
            >
              <IconLayers size={16} />
              <span>ดูชุดรายวัน (Day Packs)</span>
            </button>

            {sessionSource.type === 'daily' && firstDayPackWithCards && (
              <button
                type="button"
                onClick={() => onStartLocalDayPractice(firstDayPackWithCards.id)}
                className="tactile-press inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]"
              >
                <IconTarget size={16} />
                <span className="tabular-nums">
                  ฝึก Day {firstDayPackWithCards.dayNumber}
                </span>
              </button>
            )}

            {sessionSource.type === 'day' && (
              <button
                type="button"
                onClick={onClearDaySession}
                className="tactile-press inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]"
              >
                <span>กลับคิวประจำวัน</span>
              </button>
            )}

            {onSelectNextLevel && levelCards.length > 0 && (
              <button
                type="button"
                onClick={onSelectNextLevel}
                className="tactile-press inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2 text-sm font-medium text-[var(--accent-primary)] hover:opacity-90"
              >
                <span>ไประดับถัดไป</span>
                <IconChevronRight size={16} />
              </button>
            )}
          </div>
        </section>
      ) : isSessionComplete ? (
        <div className="view-level-enter">
          <SessionComplete
            reviewedCount={reviewedCount}
            ratingCounts={session.ratingCounts}
            sourceLabel={sessionSourceLabel}
            modeLabel={
              studyMode === 'flip'
                ? 'พลิกการ์ด'
                : studyMode === 'type'
                  ? 'ฝึกพิมพ์ตอบ'
                  : 'ฝึกฟัง'
            }
            canUndo={canUndo}
            remainingDailyCount={remainingDailyAfterComplete}
            onUndoLast={() => void handleUndo()}
            onRepeatSession={handleRepeatSession}
            onShuffleRepeatSession={
              effectiveCardIds.length > 1 ? handleShuffleRepeatSession : undefined
            }
            onContinueDailyQueue={
              remainingDailyAfterComplete > 0 ? onReloadFreshQueue : undefined
            }
            onOpenDayPacks={onSelectDayPacksView}
            onSelectNextLevel={onSelectNextLevel}
          />
        </div>
      ) : currentCard ? (
        <div
          key={`stage-${studyMode}`}
          className={`flex flex-col gap-4 ${
            modeSlideDir === 'forward' ? 'view-slide-forward' : 'view-slide-backward'
          }`}
        >
          {/* Animated card wrapper */}
          <div className={deckMotionClass}>
            {studyMode === 'flip' ? (
              <Flashcard3D
                card={currentCard}
                sourceTag={sourceTag}
                studyDirection={settings.studyDirection}
                isFlipped={isFlipped}
                showReading={showReading}
                isSpeaking={audio.isSpeaking}
                activeRate={audio.activeRate}
                audioSupported={audio.isSupported}
                onFlip={handleFlip}
                onToggleReading={onToggleReading}
                onSpeak={speakText}
                onToggleBookmark={() => void handleToggleBookmark()}
                onSaveNote={handleSaveNote}
              />
            ) : studyMode === 'type' ? (
              <TypingRecallCard
                key={`${currentCard.id}-${settings.studyDirection}-${repeatNonce}`}
                card={currentCard}
                sourceTag={sourceTag}
                languageCode={language.code}
                languageName={language.name}
                studyDirection={settings.studyDirection}
                showReading={showReading}
                isSpeaking={audio.isSpeaking}
                activeRate={audio.activeRate}
                audioSupported={audio.isSupported}
                onToggleReading={onToggleReading}
                onSpeak={speakText}
                onRevealedChange={handleTypingRevealedChange}
                onQuickRate={(rating) => void handleRate(rating)}
                onToggleBookmark={() => void handleToggleBookmark()}
                onSaveNote={handleSaveNote}
              />
            ) : (
              <ListeningRecallCard
                key={`${currentCard.id}-${repeatNonce}`}
                card={currentCard}
                sourceTag={sourceTag}
                showReading={showReading}
                isRevealed={listenRevealed}
                isSpeaking={audio.isSpeaking}
                activeRate={audio.activeRate}
                audioSupported={audio.isSupported}
                onReveal={() => setListenRevealed(true)}
                onToggleReading={onToggleReading}
                onSpeak={speakText}
                onToggleBookmark={() => void handleToggleBookmark()}
                onSaveNote={handleSaveNote}
              />
            )}
          </div>

          {/* FSRS Rating Bar (shown once answer is revealed) */}
          {isAnswerVisible ? (
            <RatingBar
              cardSrs={currentCard.srs}
              canUndo={canUndo}
              disabled={isCommitting}
              recommendedRating={studyMode === 'type' ? typingRecommendedRating : null}
              onRate={(rating) => void handleRate(rating)}
              onUndo={() => void handleUndo()}
            />
          ) : (
            canUndo && (
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={isCommitting}
                  onClick={() => void handleUndo()}
                  className="tactile-press inline-flex min-h-[34px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>ย้อนกลับใบก่อนหน้า</span>
                  <kbd className="rounded border border-[var(--border-strong)] px-1.5 py-0.5 font-mono text-xs leading-none">
                    Z
                  </kbd>
                </button>
              </div>
            )
          )}

          {/* Compact keyboard shortcut legend (>= 12px) */}
          <p className="m-0 hidden text-center text-xs text-[var(--ink-hint)] sm:block">
            {studyMode === 'flip'
              ? 'คีย์ลัด: Space พลิกการ์ด · 1–4 ประเมิน · R ฟังเสียง · Z ย้อนกลับ'
              : studyMode === 'type'
                ? 'คีย์ลัด: Enter ตรวจคำตอบ/ไปต่อ · 1–4 ประเมิน · R ฟังเสียง · Z ย้อนกลับ'
                : 'คีย์ลัด: Space เปิดเฉลย · 1–4 ประเมิน · R ฟังซ้ำ · Z ย้อนกลับ'}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function StudyWorkspace(props: StudyWorkspaceProps) {
  const [studyMode, setStudyMode] = useState<StudyMode>('flip');
  const [showReading, setShowReading] = useState(true);
  const [localPractice, setLocalPractice] = useState<{
    levelId: string;
    dayPackId: string;
  } | null>(null);
  const [sessionRunId, setSessionRunId] = useState(0);

  const isLocalPracticeActive =
    props.sessionSource.type === 'daily' &&
    localPractice !== null &&
    localPractice.levelId === props.level.id;

  const effectiveSource: StudySessionSource = isLocalPracticeActive
    ? { type: 'day', dayPackId: localPractice.dayPackId, drillMode: 'all' }
    : props.sessionSource;

  const sessionKey = [
    props.level.id,
    effectiveSource.type === 'daily'
      ? 'daily'
      : `day:${effectiveSource.dayPackId}:${effectiveSource.drillMode}`,
    props.settings.maxReviewsPerDay,
    props.settings.maxNewPerDay,
    sessionRunId,
  ].join('|');

  const handleClearSession = () => {
    if (isLocalPracticeActive) {
      setLocalPractice(null);
    } else {
      props.onClearDaySession();
    }
  };

  return (
    <StudySessionInner
      key={sessionKey}
      {...props}
      sessionSource={effectiveSource}
      onClearDaySession={handleClearSession}
      studyMode={studyMode}
      showReading={showReading}
      onChangeStudyMode={setStudyMode}
      onToggleReading={() => setShowReading((prev) => !prev)}
      onStartLocalDayPractice={(dayPackId) =>
        setLocalPractice({ levelId: props.level.id, dayPackId })
      }
      isLocalPractice={isLocalPracticeActive}
      onReloadFreshQueue={() => setSessionRunId((n) => n + 1)}
    />
  );
}
