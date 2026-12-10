import { useCallback, useMemo, useRef, useState, type FormEvent } from 'react';
import { Drawer } from '@/components/Drawer';
import {
  IconAlertCircle,
  IconBookOpen,
  IconCheck,
  IconCheckCircle,
  IconChevronRight,
  IconKeyboard,
  IconPlus,
  IconRefresh,
  IconRotateCw,
  IconSearch,
  IconTarget,
  IconVolume,
  IconX,
} from '@/components/Icons';
import { ProgressBar } from '@/components/ProgressBar';
import { isCardDue } from '@/domain/srs';
import type {
  GrammarCloze,
  GrammarExample,
  GrammarPoint,
  GrammarStatus,
  Language,
  Level,
  RatingValue,
} from '@/domain/types';
import { useAudioTts } from '@/hooks/useAudioTts';
import { useSlidingIndicator } from '@/hooks/useSlidingIndicator';
import {
  addGrammarPoint,
  commitGrammarReview,
  deleteGrammarPoint,
  setGrammarStatus,
} from '@/storage/repositories';
import { GrammarDetailDrawer } from './GrammarDetailDrawer';
import {
  GRAMMAR_STATUS_META,
  sortGrammarForPractice,
} from './grammarHelpers';
import {
  GrammarPracticeCard,
  type GrammarPracticeMode,
} from './GrammarPracticeCard';

export interface GrammarWorkspaceProps {
  language: Language;
  level: Level;
  grammarPoints: GrammarPoint[];
  onDataMutated: () => Promise<void>;
}

type WorkspaceTab = 'library' | 'practice';
type LibraryStatusFilter = 'all' | GrammarStatus;
type PracticeScope = 'unmastered' | 'all';
type DeckMotion = 'idle' | 'exit' | 'enter';

const GRAMMAR_PAGE_SIZE = 20;
const MAX_PRACTICE_SESSION_SIZE = 15;

const EMPTY_RATING_COUNTS: Record<RatingValue, number> = {
  1: 0,
  2: 0,
  3: 0,
  4: 0,
};

const LIBRARY_STATUS_PILLS: ReadonlyArray<{
  id: LibraryStatusFilter;
  label: string;
}> = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'new', label: 'ยังไม่เรียน' },
  { id: 'learning', label: 'กำลังฝึก' },
  { id: 'mastered', label: 'แม่นแล้ว' },
];

const BREAKDOWN_ITEMS: ReadonlyArray<{
  rating: RatingValue;
  label: string;
  fgVar: string;
  bgVar: string;
  borderVar: string;
}> = [
  {
    rating: 1,
    label: 'Again',
    fgVar: 'var(--status-again-fg)',
    bgVar: 'var(--status-again-bg)',
    borderVar: 'var(--status-again-border)',
  },
  {
    rating: 2,
    label: 'Hard',
    fgVar: 'var(--status-hard-fg)',
    bgVar: 'var(--status-hard-bg)',
    borderVar: 'var(--status-hard-border)',
  },
  {
    rating: 3,
    label: 'Good',
    fgVar: 'var(--status-good-fg)',
    bgVar: 'var(--status-good-bg)',
    borderVar: 'var(--status-good-border)',
  },
  {
    rating: 4,
    label: 'Easy',
    fgVar: 'var(--status-easy-fg)',
    bgVar: 'var(--status-easy-bg)',
    borderVar: 'var(--status-easy-border)',
  },
];

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function AudioEqualizer() {
  return (
    <span className="inline-flex h-3.5 items-end gap-[2px]" aria-hidden="true">
      <span className="eq-bar h-3.5 w-[2.5px] rounded-full bg-current" />
      <span className="eq-bar h-3.5 w-[2.5px] rounded-full bg-current" />
      <span className="eq-bar h-3.5 w-[2.5px] rounded-full bg-current" />
    </span>
  );
}

interface AddGrammarFormProps {
  language: Language;
  level: Level;
  nextOrder: number;
  onCancel: () => void;
  onSaved: () => Promise<void>;
}

function AddGrammarForm({
  language,
  level,
  nextOrder,
  onCancel,
  onSaved,
}: AddGrammarFormProps) {
  const [pattern, setPattern] = useState('');
  const [reading, setReading] = useState('');
  const [formula, setFormula] = useState('');
  const [meaning, setMeaning] = useState('');
  const [explanation, setExplanation] = useState('');
  const [exampleSentence, setExampleSentence] = useState('');
  const [exampleReading, setExampleReading] = useState('');
  const [exampleTranslation, setExampleTranslation] = useState('');
  const [clozePrompt, setClozePrompt] = useState('');
  const [clozeAnswer, setClozeAnswer] = useState('');
  const [clozeHint, setClozeHint] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedPattern = pattern.trim();
    const trimmedFormula = formula.trim();
    const trimmedMeaning = meaning.trim();
    const trimmedClozePrompt = clozePrompt.trim();
    const trimmedClozeAnswer = clozeAnswer.trim();

    if (!trimmedPattern || !trimmedMeaning) {
      setError('กรุณาระบุรูปแบบไวยากรณ์และความหมายก่อนบันทึก');
      return;
    }

    if ((trimmedClozePrompt && !trimmedClozeAnswer) || (!trimmedClozePrompt && trimmedClozeAnswer)) {
      setError('หากต้องการสร้างโจทย์เติมคำ กรุณากรอกทั้งประโยคที่มี ___ และคำตอบที่ถูกต้อง');
      return;
    }

    const examples: GrammarExample[] = [];
    if (exampleSentence.trim().length > 0) {
      examples.push({
        sentence: exampleSentence.trim(),
        reading: exampleReading.trim() || undefined,
        translation: exampleTranslation.trim() || trimmedMeaning,
      });
    }

    let cloze: GrammarCloze | undefined;
    if (trimmedClozePrompt && trimmedClozeAnswer) {
      cloze = {
        prompt: trimmedClozePrompt,
        answer: trimmedClozeAnswer,
        hint: clozeHint.trim() || undefined,
      };
    }

    setError(null);
    setIsSaving(true);
    try {
      await addGrammarPoint({
        languageId: language.id,
        levelId: level.id,
        pattern: trimmedPattern,
        reading: reading.trim() || undefined,
        formula: trimmedFormula || trimmedPattern,
        meaning: trimmedMeaning,
        explanation: explanation.trim(),
        examples,
        cloze,
        status: 'new',
        order: nextOrder,
      });
      await onSaved();
    } catch {
      setError('ไม่สามารถบันทึกหัวข้อไวยากรณ์ได้ กรุณาลองใหม่อีกครั้ง');
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 pb-2" noValidate>
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[var(--radius-sm)] border px-3 py-2.5 text-xs font-medium"
          style={{
            color: 'var(--status-again-fg)',
            backgroundColor: 'var(--status-again-bg)',
            borderColor: 'var(--status-again-border)',
          }}
        >
          <IconAlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="add-grammar-pattern" className="text-xs font-medium text-[var(--ink-secondary)]">
          รูปแบบไวยากรณ์ (Pattern) <span style={{ color: 'var(--status-again-fg)' }}>*</span>
        </label>
        <input
          id="add-grammar-pattern"
          type="text"
          value={pattern}
          onChange={(e) => {
            setPattern(e.target.value);
            if (error) setError(null);
          }}
          placeholder="เช่น 〜てみる / used to + V / -아/어서"
          aria-invalid={Boolean(error && !pattern.trim())}
          className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="add-grammar-reading" className="text-xs font-medium text-[var(--ink-secondary)]">
            คำอ่าน / Pinyin (ไม่บังคับ)
          </label>
          <input
            id="add-grammar-reading"
            type="text"
            value={reading}
            onChange={(e) => setReading(e.target.value)}
            placeholder="เช่น te miru / bǎ"
            className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="add-grammar-formula" className="text-xs font-medium text-[var(--ink-secondary)]">
            โครงสร้าง (Formula)
          </label>
          <input
            id="add-grammar-formula"
            type="text"
            value={formula}
            onChange={(e) => setFormula(e.target.value)}
            placeholder="เช่น V-て + みる"
            className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="add-grammar-meaning" className="text-xs font-medium text-[var(--ink-secondary)]">
          ความหมาย <span style={{ color: 'var(--status-again-fg)' }}>*</span>
        </label>
        <input
          id="add-grammar-meaning"
          type="text"
          value={meaning}
          onChange={(e) => {
            setMeaning(e.target.value);
            if (error) setError(null);
          }}
          placeholder="เช่น ลองทำดู · try doing"
          aria-invalid={Boolean(error && !meaning.trim())}
          className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="add-grammar-explanation" className="text-xs font-medium text-[var(--ink-secondary)]">
          คำอธิบายและวิธีใช้
        </label>
        <textarea
          id="add-grammar-explanation"
          rows={3}
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          placeholder="อธิบายบริบท ข้อควรระวัง หรือความแตกต่างจากไวยากรณ์อื่น..."
          className="w-full resize-y rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
        />
      </div>

      <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4">
        <span className="block text-xs font-semibold text-[var(--ink-primary)]">
          ประโยคตัวอย่าง (ไม่บังคับ)
        </span>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="add-grammar-ex-sentence" className="text-xs font-medium text-[var(--ink-secondary)]">
            ประโยคภาษา{language.name}
          </label>
          <input
            id="add-grammar-ex-sentence"
            type="text"
            value={exampleSentence}
            onChange={(e) => setExampleSentence(e.target.value)}
            placeholder="พิมพ์ประโยคตัวอย่าง..."
            className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="add-grammar-ex-reading" className="text-xs font-medium text-[var(--ink-secondary)]">
              คำอ่านประโยค
            </label>
            <input
              id="add-grammar-ex-reading"
              type="text"
              value={exampleReading}
              onChange={(e) => setExampleReading(e.target.value)}
              placeholder="ไม่บังคับ"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="add-grammar-ex-trans" className="text-xs font-medium text-[var(--ink-secondary)]">
              คำแปลภาษาไทย
            </label>
            <input
              id="add-grammar-ex-trans"
              type="text"
              value={exampleTranslation}
              onChange={(e) => setExampleTranslation(e.target.value)}
              placeholder="คำแปลประโยคตัวอย่าง..."
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
            />
          </div>
        </div>
      </div>

      <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4">
        <span className="block text-xs font-semibold text-[var(--ink-primary)]">
          โจทย์เติมคำในช่องว่าง Cloze (ไม่บังคับ)
        </span>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="add-grammar-cloze-prompt" className="text-xs font-medium text-[var(--ink-secondary)]">
            ประโยคโจทย์ (ใช้ ___ แทนช่องว่าง)
          </label>
          <input
            id="add-grammar-cloze-prompt"
            type="text"
            value={clozePrompt}
            onChange={(e) => setClozePrompt(e.target.value)}
            placeholder="เช่น この料理を食べ___。"
            className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="add-grammar-cloze-answer" className="text-xs font-medium text-[var(--ink-secondary)]">
              คำตอบในช่องว่าง
            </label>
            <input
              id="add-grammar-cloze-answer"
              type="text"
              value={clozeAnswer}
              onChange={(e) => setClozeAnswer(e.target.value)}
              placeholder="เช่น てみます"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="add-grammar-cloze-hint" className="text-xs font-medium text-[var(--ink-secondary)]">
              คำใบ้ (ไม่บังคับ)
            </label>
            <input
              id="add-grammar-cloze-hint"
              type="text"
              value={clozeHint}
              onChange={(e) => setClozeHint(e.target.value)}
              placeholder="เช่น รูปて + みます"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-[var(--border-hairline)] pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="tactile-press cursor-pointer rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-50"
        >
          ยกเลิก
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="tactile-press inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-4 py-2 text-xs font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] disabled:opacity-50"
        >
          <IconCheck size={14} />
          <span>{isSaving ? 'กำลังบันทึก...' : 'เพิ่มไวยากรณ์'}</span>
        </button>
      </div>
    </form>
  );
}

interface PracticeSessionState {
  locked: boolean;
  pointIds: string[];
  currentIndex: number;
  ratingCounts: Record<RatingValue, number>;
  focusedPointId: string | null;
}

function buildPracticePool(
  grammarPoints: readonly GrammarPoint[],
  scope: PracticeScope,
): GrammarPoint[] {
  const filtered =
    scope === 'unmastered'
      ? grammarPoints.filter((p) => p.status !== 'mastered')
      : grammarPoints;
  return sortGrammarForPractice(filtered).slice(0, MAX_PRACTICE_SESSION_SIZE);
}

function GrammarWorkspaceInner({
  language,
  level,
  grammarPoints,
  onDataMutated,
}: GrammarWorkspaceProps) {
  const {
    isSupported: audioSupported,
    isSpeaking,
    speak,
    stop: stopAudio,
  } = useAudioTts();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('library');
  const {
    setContainer: setGrammarTabContainer,
    indicatorStyle: grammarTabIndicatorStyle,
  } = useSlidingIndicator<WorkspaceTab>(activeTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<LibraryStatusFilter>('all');
  const [page, setPage] = useState(1);
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [speakingPointId, setSpeakingPointId] = useState<string | null>(null);

  // Practice state
  const [practiceScope, setPracticeScope] = useState<PracticeScope>('unmastered');
  const [practiceMode, setPracticeMode] = useState<GrammarPracticeMode>('flip');
  const [practiceSession, setPracticeSession] = useState<PracticeSessionState>({
    locked: false,
    pointIds: [],
    currentIndex: 0,
    ratingCounts: { ...EMPTY_RATING_COUNTS },
    focusedPointId: null,
  });
  const [deckMotion, setDeckMotion] = useState<DeckMotion>('idle');
  const [isCommitting, setIsCommitting] = useState(false);
  const [practiceError, setPracticeError] = useState<string | null>(null);
  const [sessionNonce, setSessionNonce] = useState(0);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const motionTimerRef = useRef<number | null>(null);

  const pointsById = useMemo(() => {
    const map = new Map<string, GrammarPoint>();
    for (const pt of grammarPoints) {
      map.set(pt.id, pt);
    }
    return map;
  }, [grammarPoints]);

  const stats = useMemo(() => {
    let mastered = 0;
    let learning = 0;
    let newCount = 0;
    let dueCount = 0;

    for (const pt of grammarPoints) {
      if (pt.status === 'mastered') {
        mastered += 1;
      } else if (pt.status === 'learning') {
        learning += 1;
      } else {
        newCount += 1;
      }
      if (isCardDue(pt.srs)) {
        dueCount += 1;
      }
    }

    const total = grammarPoints.length;
    const unmastered = total - mastered;
    const masteredPercent = total > 0 ? (mastered / total) * 100 : 0;

    return {
      total,
      mastered,
      learning,
      newCount,
      unmastered,
      dueCount,
      masteredPercent,
    };
  }, [grammarPoints]);

  const statusCounts: Record<LibraryStatusFilter, number> = {
    all: stats.total,
    new: stats.newCount,
    learning: stats.learning,
    mastered: stats.mastered,
  };

  const filteredPoints = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return grammarPoints.filter((pt) => {
      if (statusFilter !== 'all' && pt.status !== statusFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        pt.pattern.toLowerCase().includes(query) ||
        (pt.reading?.toLowerCase().includes(query) ?? false) ||
        pt.formula.toLowerCase().includes(query) ||
        pt.meaning.toLowerCase().includes(query) ||
        pt.explanation.toLowerCase().includes(query)
      );
    });
  }, [grammarPoints, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPoints.length / GRAMMAR_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * GRAMMAR_PAGE_SIZE;
  const visiblePoints = useMemo(
    () => filteredPoints.slice(pageStart, pageStart + GRAMMAR_PAGE_SIZE),
    [filteredPoints, pageStart],
  );

  const hasActiveFilters = searchQuery.trim().length > 0 || statusFilter !== 'all';

  const selectedPoint = selectedPointId ? (pointsById.get(selectedPointId) ?? null) : null;

  const nextOrder = useMemo(() => {
    let maxOrder = 0;
    for (const pt of grammarPoints) {
      if (pt.order > maxOrder) {
        maxOrder = pt.order;
      }
    }
    return maxOrder + 1;
  }, [grammarPoints]);

  // Live practice queue when session is not locked
  const livePracticePool = useMemo(
    () => buildPracticePool(grammarPoints, practiceScope),
    [grammarPoints, practiceScope],
  );

  const effectivePracticeIds = useMemo(() => {
    if (practiceSession.focusedPointId) {
      return pointsById.has(practiceSession.focusedPointId)
        ? [practiceSession.focusedPointId]
        : [];
    }
    const baseIds = practiceSession.locked
      ? practiceSession.pointIds
      : livePracticePool.map((pt) => pt.id);
    return baseIds.filter((id) => pointsById.has(id));
  }, [
    practiceSession.focusedPointId,
    practiceSession.locked,
    practiceSession.pointIds,
    livePracticePool,
    pointsById,
  ]);

  const practiceTotalCount = effectivePracticeIds.length;
  const currentPracticeId =
    practiceSession.currentIndex < practiceTotalCount
      ? effectivePracticeIds[practiceSession.currentIndex]
      : undefined;
  const currentPracticePoint = currentPracticeId
    ? pointsById.get(currentPracticeId)
    : undefined;
  const isPracticeComplete =
    practiceTotalCount > 0 && practiceSession.currentIndex >= practiceTotalCount;
  const reviewedCount =
    practiceSession.ratingCounts[1] +
    practiceSession.ratingCounts[2] +
    practiceSession.ratingCounts[3] +
    practiceSession.ratingCounts[4];
  const practiceProgressPercent =
    practiceTotalCount > 0
      ? (Math.min(practiceSession.currentIndex, practiceTotalCount) / practiceTotalCount) *
        100
      : 0;

  const focusedPoint = practiceSession.focusedPointId
    ? pointsById.get(practiceSession.focusedPointId)
    : undefined;

  const scheduleMotionReset = useCallback((durationMs: number) => {
    if (motionTimerRef.current !== null) {
      window.clearTimeout(motionTimerRef.current);
    }
    motionTimerRef.current = window.setTimeout(() => {
      setDeckMotion('idle');
      motionTimerRef.current = null;
    }, durationMs);
  }, []);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setPage(1);
    searchInputRef.current?.focus();
  };

  const handleQuickSpeak = (point: GrammarPoint) => {
    const firstSentence = point.examples[0]?.sentence?.trim();
    if (!audioSupported || !firstSentence) {
      return;
    }
    setSpeakingPointId(point.id);
    speak(firstSentence, language.ttsLang, {
      rate: 1,
      voiceURI: language.preferredVoiceURI,
    });
  };

  const handleChangeStatus = async (grammarId: string, nextStatus: GrammarStatus) => {
    await setGrammarStatus(grammarId, nextStatus);
    await onDataMutated();
  };

  const handleDeletePoint = async (grammarId: string) => {
    await deleteGrammarPoint(grammarId);
    setSelectedPointId(null);
    await onDataMutated();
  };

  const handleStartSinglePointPractice = (point: GrammarPoint) => {
    stopAudio();
    setSelectedPointId(null);
    setPracticeError(null);
    setDeckMotion('idle');
    setSessionNonce((n) => n + 1);
    setPracticeSession({
      locked: true,
      pointIds: [point.id],
      currentIndex: 0,
      ratingCounts: { ...EMPTY_RATING_COUNTS },
      focusedPointId: point.id,
    });
    setActiveTab('practice');
  };

  const handleSwitchPracticeScope = (nextScope: PracticeScope) => {
    stopAudio();
    setPracticeScope(nextScope);
    setPracticeError(null);
    setDeckMotion('idle');
    setSessionNonce((n) => n + 1);
    setPracticeSession({
      locked: false,
      pointIds: [],
      currentIndex: 0,
      ratingCounts: { ...EMPTY_RATING_COUNTS },
      focusedPointId: null,
    });
  };

  const handleClearFocusedPractice = () => {
    stopAudio();
    setPracticeError(null);
    setDeckMotion('idle');
    setSessionNonce((n) => n + 1);
    setPracticeSession({
      locked: false,
      pointIds: [],
      currentIndex: 0,
      ratingCounts: { ...EMPTY_RATING_COUNTS },
      focusedPointId: null,
    });
  };

  const handleRepeatPractice = () => {
    stopAudio();
    setPracticeError(null);
    setDeckMotion('idle');
    setSessionNonce((n) => n + 1);
    setPracticeSession((prev) => ({
      ...prev,
      locked: effectivePracticeIds.length > 0,
      pointIds: effectivePracticeIds,
      currentIndex: 0,
      ratingCounts: { ...EMPTY_RATING_COUNTS },
    }));
  };

  const handleStartFreshBatch = () => {
    stopAudio();
    const freshPool = buildPracticePool(grammarPoints, practiceScope);
    setPracticeError(null);
    setDeckMotion('idle');
    setSessionNonce((n) => n + 1);
    setPracticeSession({
      locked: freshPool.length > 0,
      pointIds: freshPool.map((pt) => pt.id),
      currentIndex: 0,
      ratingCounts: { ...EMPTY_RATING_COUNTS },
      focusedPointId: null,
    });
  };

  const handleCommitPracticeRating = useCallback(
    async (rating: RatingValue) => {
      if (!currentPracticePoint || isCommitting) {
        return;
      }

      setIsCommitting(true);
      setPracticeError(null);
      stopAudio();

      const exitDelayMs = prefersReducedMotion() ? 0 : 130;
      if (exitDelayMs > 0) {
        setDeckMotion('exit');
      }

      try {
        await Promise.all([
          commitGrammarReview({
            grammarId: currentPracticePoint.id,
            rating,
          }),
          exitDelayMs > 0
            ? new Promise<void>((resolve) => {
                window.setTimeout(resolve, exitDelayMs);
              })
            : Promise.resolve(),
        ]);

        const lockedIds = effectivePracticeIds;
        setPracticeSession((prev) => ({
          ...prev,
          locked: true,
          pointIds: lockedIds,
          currentIndex: prev.currentIndex + 1,
          ratingCounts: {
            ...prev.ratingCounts,
            [rating]: prev.ratingCounts[rating] + 1,
          },
        }));

        if (!prefersReducedMotion()) {
          setDeckMotion('enter');
          scheduleMotionReset(250);
        } else {
          setDeckMotion('idle');
        }

        await onDataMutated();
      } catch (err) {
        setDeckMotion('idle');
        setPracticeError(
          err instanceof Error
            ? `บันทึกผลไม่สำเร็จ: ${err.message}`
            : 'ไม่สามารถบันทึกผลการฝึกไวยากรณ์ได้ กรุณาลองใหม่อีกครั้ง',
        );
      } finally {
        setIsCommitting(false);
      }
    },
    [
      currentPracticePoint,
      isCommitting,
      stopAudio,
      effectivePracticeIds,
      scheduleMotionReset,
      onDataMutated,
    ],
  );

  const deckMotionClass =
    deckMotion === 'exit'
      ? 'deck-exit'
      : deckMotion === 'enter'
        ? 'deck-enter'
        : '';

  const scopePoolSize =
    practiceScope === 'unmastered' ? stats.unmastered : stats.total;

  return (
    <section
      aria-label="พื้นที่เรียนรู้และฝึกไวยากรณ์"
      className="flex min-w-0 flex-col gap-4"
    >
      {/* Top Summary & Mode Switcher Bar */}
      <div className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
              <span className="font-semibold text-[var(--ink-primary)]">
                {stats.total} หัวข้อ
              </span>
              <span aria-hidden="true">·</span>
              <span>
                แม่นแล้ว {stats.mastered}/{stats.total}
              </span>
              <span aria-hidden="true">·</span>
              <span>กำลังฝึก {stats.learning}</span>
              {stats.dueCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span style={{ color: 'var(--status-hard-fg)' }}>
                    ถึงกำหนด {stats.dueCount}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Mode Switcher with Sliding Pill Indicator */}
          <div
            ref={setGrammarTabContainer}
            role="group"
            aria-label="มุมมองไวยากรณ์"
            className="relative inline-flex shrink-0 self-start rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] p-1 sm:self-auto"
          >
            <span
              aria-hidden="true"
              className="tab-indicator"
              style={grammarTabIndicatorStyle}
            />
            <button
              data-tab-key="library"
              type="button"
              onClick={() => {
                stopAudio();
                setActiveTab('library');
              }}
              aria-pressed={activeTab === 'library'}
              className={`relative z-10 inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-[4px] px-3 py-1 text-xs font-medium transition-colors ${
                activeTab === 'library'
                  ? 'text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <IconBookOpen size={14} />
              <span>คลังไวยากรณ์</span>
            </button>

            <button
              data-tab-key="practice"
              type="button"
              onClick={() => {
                stopAudio();
                setActiveTab('practice');
              }}
              aria-pressed={activeTab === 'practice'}
              className={`relative z-10 inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-[4px] px-3 py-1 text-xs font-medium transition-colors ${
                activeTab === 'practice'
                  ? 'text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <IconTarget size={14} />
              <span>ฝึกไวยากรณ์</span>
            </button>
          </div>
        </div>

        <ProgressBar
          value={stats.masteredPercent}
          size="hairline"
          tone={stats.total > 0 && stats.mastered === stats.total ? 'good' : 'accent'}
          label="ความก้าวหน้าการเรียนไวยากรณ์ในระดับนี้"
        />
      </div>

      {/* LIBRARY MODE */}
      {activeTab === 'library' ? (
        <div key="grammar-library" className="view-slide-backward flex min-w-0 flex-col gap-4">
          {/* Search + Add + Status Filter Toolbar */}
          <div className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 sm:p-4">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              {/* Stable instant search input */}
              <div className="relative min-w-0 flex-1 sm:max-w-md">
                <IconSearch
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--ink-hint)]"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder={`ค้นหารูปแบบ, โครงสร้าง, ความหมาย หรือคำอธิบาย (${level.label})...`}
                  aria-label="ค้นหาไวยากรณ์"
                  className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-2 pr-9 pl-9 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
                />
                {searchQuery.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setPage(1);
                      searchInputRef.current?.focus();
                    }}
                    aria-label="ล้างคำค้นหา"
                    className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-[var(--radius-sm)] p-1 text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
                  >
                    <IconX size={14} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsAddDrawerOpen(true)}
                className="tactile-press inline-flex min-h-[38px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-3.5 py-2 text-xs font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
              >
                <IconPlus size={15} />
                <span>เพิ่มไวยากรณ์เอง</span>
              </button>
            </div>

            {/* Status Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border-hairline)] pt-3">
              <div
                role="group"
                aria-label="กรองตามสถานะไวยากรณ์"
                className="flex flex-wrap items-center gap-1.5"
              >
                {LIBRARY_STATUS_PILLS.map((pill) => {
                  const active = statusFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => {
                        setStatusFilter(pill.id);
                        setPage(1);
                      }}
                      aria-pressed={active}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium transition-colors"
                      style={
                        active
                          ? {
                              color: 'var(--accent-primary)',
                              backgroundColor: 'var(--accent-soft)',
                              borderColor: 'var(--accent-border)',
                            }
                          : {
                              color: 'var(--ink-secondary)',
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-hairline)',
                            }
                      }
                    >
                      <span>{pill.label}</span>
                      <span className="tabular-nums opacity-80">
                        {statusCounts[pill.id]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] px-2 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
                >
                  <IconRefresh size={13} />
                  <span>ล้างตัวกรอง</span>
                </button>
              )}

              <span className="ml-auto text-xs text-[var(--ink-hint)] tabular-nums">
                แสดง {filteredPoints.length} จาก {stats.total} หัวข้อ
              </span>
            </div>
          </div>

          {/* Empty State or Hairline List */}
          {filteredPoints.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-12 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)]">
                <IconBookOpen size={18} />
              </div>

              {stats.total === 0 ? (
                <>
                  <div className="space-y-1">
                    <p className="m-0 text-sm font-semibold text-[var(--ink-primary)]">
                      ยังไม่มีหัวข้อไวยากรณ์ในระดับ {level.label}
                    </p>
                    <p className="measure-prose mx-auto m-0 text-xs text-[var(--ink-secondary)]">
                      ชุดไวยากรณ์อาจกำลังซิงค์ข้อมูลอยู่ หรือคุณสามารถเพิ่มโน้ตไวยากรณ์ด้วยตัวเองได้ทันที
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddDrawerOpen(true)}
                    className="tactile-press mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-3.5 py-2 text-xs font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
                  >
                    <IconPlus size={14} />
                    <span>เพิ่มไวยากรณ์เอง</span>
                  </button>
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    <p className="m-0 text-sm font-semibold text-[var(--ink-primary)]">
                      ไม่พบหัวข้อไวยากรณ์ที่ตรงกับตัวกรอง
                    </p>
                    <p className="measure-prose mx-auto m-0 text-xs text-[var(--ink-secondary)]">
                      ลองเปลี่ยนคำค้นหา สถานะ หรือล้างตัวกรองเพื่อดูหัวข้อทั้งหมดในระดับนี้
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="tactile-press mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)]"
                  >
                    <IconRefresh size={14} />
                    <span>ล้างตัวกรอง</span>
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <ul className="m-0 list-none divide-y divide-[var(--border-hairline)] p-0">
                {visiblePoints.map((point) => {
                  const statusMeta = GRAMMAR_STATUS_META[point.status];
                  const firstExample = point.examples[0];
                  const isPointSpeaking = isSpeaking && speakingPointId === point.id;

                  return (
                    <li
                      key={point.id}
                      className="flex min-w-0 items-stretch gap-2 px-4 py-3.5 transition-colors hover:bg-[var(--bg-hover)]"
                    >
                      {/* Main clickable area opening detail drawer */}
                      <button
                        type="button"
                        onClick={() => setSelectedPointId(point.id)}
                        className="flex min-w-0 flex-1 cursor-pointer flex-col gap-1.5 text-left"
                      >
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                          <span className="break-words text-base font-semibold text-[var(--ink-primary)]">
                            {point.pattern}
                          </span>
                          {point.reading && point.reading.trim().length > 0 && (
                            <span className="break-words text-xs text-[var(--ink-secondary)]">
                              {point.reading}
                            </span>
                          )}
                          <span
                            className="inline-flex shrink-0 items-center rounded-[4px] border px-2 py-0.5 text-xs font-medium"
                            style={statusMeta.badgeStyle}
                          >
                            {statusMeta.label}
                          </span>
                        </div>

                        {point.formula.trim().length > 0 && (
                          <div className="max-w-full">
                            <span className="inline-block max-w-full break-words rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 font-mono text-xs text-[var(--ink-secondary)]">
                              {point.formula}
                            </span>
                          </div>
                        )}

                        <p className="m-0 break-words text-sm font-medium text-[var(--ink-primary)]">
                          {point.meaning}
                        </p>

                        {firstExample && (
                          <div className="min-w-0 space-y-0.5 pt-0.5">
                            <p className="measure-prose m-0 line-clamp-1 break-words text-xs text-[var(--ink-secondary)]">
                              {firstExample.sentence}
                            </p>
                            <p className="measure-prose m-0 line-clamp-1 break-words text-xs text-[var(--ink-hint)]">
                              {firstExample.translation}
                            </p>
                          </div>
                        )}
                      </button>

                      {/* Right quick actions: audio + chevron cue */}
                      <div className="flex shrink-0 flex-col items-end justify-between gap-2 pl-1">
                        {firstExample ? (
                          <button
                            type="button"
                            disabled={!audioSupported}
                            onClick={() => handleQuickSpeak(point)}
                            aria-label={`ฟังเสียงตัวอย่างของ ${point.pattern}`}
                            title={
                              audioSupported
                                ? 'ฟังเสียงประโยคตัวอย่าง'
                                : 'เบราว์เซอร์ไม่รองรับเสียงอ่าน'
                            }
                            className={`tactile-press inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                              isPointSpeaking
                                ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                : 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                            }`}
                          >
                            {isPointSpeaking ? <AudioEqualizer /> : <IconVolume size={15} />}
                          </button>
                        ) : (
                          <span className="h-8 w-8" aria-hidden="true" />
                        )}

                        <span
                          aria-hidden="true"
                          className="pointer-events-none text-[var(--ink-hint)]"
                        >
                          <IconChevronRight size={16} />
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Pagination Footer */}
              {totalPages > 1 && (
                <nav
                  aria-label="เปลี่ยนหน้าคลังไวยากรณ์"
                  className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-4 py-2.5 text-xs"
                >
                  <span className="text-[var(--ink-secondary)] tabular-nums">
                    แสดง {pageStart + 1}–
                    {Math.min(pageStart + GRAMMAR_PAGE_SIZE, filteredPoints.length)} จาก{' '}
                    {filteredPoints.length} หัวข้อ
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="tactile-press cursor-pointer rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      ก่อนหน้า
                    </button>
                    <span className="px-2 text-[var(--ink-secondary)] tabular-nums">
                      หน้า {safePage} จาก {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="tactile-press cursor-pointer rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      ถัดไป
                    </button>
                  </div>
                </nav>
              )}
            </div>
          )}
        </div>
      ) : (
        /* PRACTICE MODE */
        <div key="grammar-practice" className="view-slide-forward mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-4">
          {/* Practice Controls Toolbar */}
          <div className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Scope Selector or Focused Single-Point Banner */}
              {focusedPoint ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-medium text-[var(--accent-primary)]">
                    <IconTarget size={14} />
                    <span>ฝึกเฉพาะหัวข้อ: {focusedPoint.pattern}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleClearFocusedPractice}
                    className="tactile-press inline-flex min-h-[28px] cursor-pointer items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
                  >
                    กลับสู่ชุดฝึกปกติ
                  </button>
                </div>
              ) : (
                <div
                  role="group"
                  aria-label="ขอบเขตหัวข้อที่จะฝึก"
                  className="inline-flex flex-wrap rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => handleSwitchPracticeScope('unmastered')}
                    aria-pressed={practiceScope === 'unmastered'}
                    className="cursor-pointer rounded-[4px] px-2.5 py-1.5 text-xs font-medium transition-colors"
                    style={
                      practiceScope === 'unmastered'
                        ? {
                            backgroundColor: 'var(--bg-surface)',
                            color: 'var(--ink-primary)',
                            border: '1px solid var(--border-hairline)',
                          }
                        : {
                            color: 'var(--ink-secondary)',
                            border: '1px solid transparent',
                          }
                    }
                  >
                    <span className="tabular-nums">
                      เฉพาะที่ยังไม่แม่น ({stats.unmastered})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSwitchPracticeScope('all')}
                    aria-pressed={practiceScope === 'all'}
                    className="cursor-pointer rounded-[4px] px-2.5 py-1.5 text-xs font-medium transition-colors"
                    style={
                      practiceScope === 'all'
                        ? {
                            backgroundColor: 'var(--bg-surface)',
                            color: 'var(--ink-primary)',
                            border: '1px solid var(--border-hairline)',
                          }
                        : {
                            color: 'var(--ink-secondary)',
                            border: '1px solid transparent',
                          }
                    }
                  >
                    <span className="tabular-nums">
                      ทั้งหมดในระดับนี้ ({stats.total})
                    </span>
                  </button>
                </div>
              )}

              {/* Practice Type Toggle */}
              <div
                role="group"
                aria-label="รูปแบบการฝึกไวยากรณ์"
                className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    stopAudio();
                    setPracticeMode('flip');
                  }}
                  aria-pressed={practiceMode === 'flip'}
                  className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-medium transition-colors"
                  style={
                    practiceMode === 'flip'
                      ? {
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--ink-primary)',
                          border: '1px solid var(--border-hairline)',
                        }
                      : {
                          color: 'var(--ink-secondary)',
                          border: '1px solid transparent',
                        }
                  }
                >
                  <IconRotateCw size={14} />
                  <span>พลิกการ์ด</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopAudio();
                    setPracticeMode('cloze');
                  }}
                  aria-pressed={practiceMode === 'cloze'}
                  className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-medium transition-colors"
                  style={
                    practiceMode === 'cloze'
                      ? {
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--ink-primary)',
                          border: '1px solid var(--border-hairline)',
                        }
                      : {
                          color: 'var(--ink-secondary)',
                          border: '1px solid transparent',
                        }
                  }
                >
                  <IconKeyboard size={14} />
                  <span>เติมคำในช่องว่าง</span>
                </button>
              </div>
            </div>

            {/* Session Progress & 15-item cap note */}
            {practiceTotalCount > 0 && (
              <div className="space-y-2 border-t border-[var(--border-hairline)] pt-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
                  <span className="tabular-nums">
                    {!focusedPoint && scopePoolSize > MAX_PRACTICE_SESSION_SIZE
                      ? `คัดรอบละ ${MAX_PRACTICE_SESSION_SIZE} หัวข้อจากทั้งหมด ${scopePoolSize} หัวข้อ`
                      : `รอบนี้มี ${practiceTotalCount} หัวข้อ`}
                  </span>
                  <span className="font-medium tabular-nums">
                    {isPracticeComplete
                      ? `${practiceTotalCount} / ${practiceTotalCount}`
                      : `${practiceSession.currentIndex + 1} / ${practiceTotalCount}`}
                  </span>
                </div>
                <ProgressBar
                  value={practiceProgressPercent}
                  size="hairline"
                  tone={isPracticeComplete ? 'good' : 'accent'}
                  label="ความคืบหน้ารอบฝึกไวยากรณ์"
                />
              </div>
            )}
          </div>

          {practiceError && (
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
                <span>{practiceError}</span>
              </span>
              <button
                type="button"
                onClick={() => setPracticeError(null)}
                className="cursor-pointer underline hover:opacity-80"
              >
                ปิด
              </button>
            </div>
          )}

          {/* Practice Stage: Empty / Complete / Active Card */}
          {practiceTotalCount === 0 ? (
            <section
              aria-label="ไม่มีหัวข้อสำหรับฝึก"
              className="flex flex-col items-center gap-4 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-10 text-center sm:py-12"
            >
              <span
                className="inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] border"
                style={
                  stats.total === 0
                    ? {
                        color: 'var(--ink-secondary)',
                        backgroundColor: 'var(--bg-surface-alt)',
                        borderColor: 'var(--border-hairline)',
                      }
                    : {
                        color: 'var(--status-good-fg)',
                        backgroundColor: 'var(--status-good-bg)',
                        borderColor: 'var(--status-good-border)',
                      }
                }
              >
                {stats.total === 0 ? <IconBookOpen size={22} /> : <IconCheck size={22} />}
              </span>

              <div className="space-y-1.5">
                <h2 className="m-0 text-lg font-semibold text-[var(--ink-primary)] sm:text-xl">
                  {stats.total === 0
                    ? `ยังไม่มีไวยากรณ์ในระดับ ${level.label}`
                    : `คุณแม่นไวยากรณ์ครบทุกหัวข้อในระดับ ${level.label} แล้ว`}
                </h2>
                <p className="measure-prose mx-auto m-0 text-sm text-[var(--ink-secondary)]">
                  {stats.total === 0
                    ? 'เพิ่มหัวข้อไวยากรณ์เองในคลัง หรือรอชุดไวยากรณ์ของระดับนี้ซิงค์เสร็จ'
                    : 'สามารถสลับไปฝึกทั้งหมดในระดับนี้เพื่อทบทวนย้ำความจำ หรือกลับไปเปิดอ่านในคลังได้'}
                </p>
              </div>

              <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
                {stats.total > 0 && practiceScope === 'unmastered' ? (
                  <button
                    type="button"
                    onClick={() => handleSwitchPracticeScope('all')}
                    className="tactile-press inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-4 py-2 text-sm font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
                  >
                    <IconTarget size={16} />
                    <span>ฝึกทั้งหมดในระดับนี้ ({stats.total})</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsAddDrawerOpen(true)}
                    className="tactile-press inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-4 py-2 text-sm font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
                  >
                    <IconPlus size={16} />
                    <span>เพิ่มไวยากรณ์เอง</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setActiveTab('library')}
                  className="tactile-press inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]"
                >
                  <IconBookOpen size={16} />
                  <span>กลับคลังไวยากรณ์</span>
                </button>
              </div>
            </section>
          ) : isPracticeComplete ? (
            <section
              aria-label="สรุปผลการฝึกไวยากรณ์"
              className="w-full rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8"
            >
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border"
                    style={{
                      color: 'var(--status-good-fg)',
                      backgroundColor: 'var(--status-good-bg)',
                      borderColor: 'var(--status-good-border)',
                    }}
                  >
                    <IconCheckCircle size={20} />
                  </span>
                  <div>
                    <h2 className="m-0 text-xl font-semibold text-[var(--ink-primary)]">
                      จบรอบฝึกไวยากรณ์แล้ว
                    </h2>
                    <p className="mt-1 mb-0 text-sm text-[var(--ink-secondary)]">
                      {level.label} · โหมด
                      {practiceMode === 'flip' ? 'พลิกการ์ด' : 'เติมคำในช่องว่าง'}
                    </p>
                  </div>
                </div>

                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-semibold text-[var(--ink-primary)] tabular-nums">
                    {reviewedCount}
                  </span>
                  <span className="text-sm text-[var(--ink-secondary)]">
                    หัวข้อที่ฝึก
                  </span>
                </div>
              </div>

              <div className="mt-6 border-t border-[var(--border-hairline)] pt-5">
                <p className="mt-0 mb-3 text-xs font-medium text-[var(--ink-hint)]">
                  สรุปผลการประเมินรอบนี้
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {BREAKDOWN_ITEMS.map((item) => (
                    <div
                      key={item.rating}
                      style={{
                        color: item.fgVar,
                        backgroundColor: item.bgVar,
                        borderColor: item.borderVar,
                      }}
                      className="flex items-center justify-between rounded-[var(--radius-sm)] border px-3 py-2.5"
                    >
                      <span className="text-xs font-semibold">{item.label}</span>
                      <span className="font-mono text-base font-semibold tabular-nums">
                        {practiceSession.ratingCounts[item.rating]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[var(--border-hairline)] pt-5">
                <button
                  type="button"
                  onClick={handleStartFreshBatch}
                  className="tactile-press inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-4 py-2 text-sm font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
                >
                  <IconTarget size={16} />
                  <span>เริ่มชุดฝึกใหม่</span>
                </button>

                <button
                  type="button"
                  onClick={handleRepeatPractice}
                  className="tactile-press inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]"
                >
                  <IconRefresh size={16} />
                  <span>ฝึกชุดเดิมซ้ำ</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('library')}
                  className="tactile-press inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]"
                >
                  <IconBookOpen size={16} />
                  <span>กลับคลังไวยากรณ์</span>
                </button>
              </div>
            </section>
          ) : currentPracticePoint ? (
            <div className={deckMotionClass}>
              <GrammarPracticeCard
                key={`${currentPracticePoint.id}-${practiceMode}-${sessionNonce}`}
                point={currentPracticePoint}
                language={language}
                levelLabel={level.label}
                mode={practiceMode}
                disabled={isCommitting}
                onRate={(rating) => void handleCommitPracticeRating(rating)}
              />
            </div>
          ) : null}
        </div>
      )}

      {/* Detail Slide-over Drawer */}
      <GrammarDetailDrawer
        point={selectedPoint}
        open={selectedPoint !== null}
        language={language}
        levelLabel={level.label}
        onClose={() => setSelectedPointId(null)}
        onChangeStatus={handleChangeStatus}
        onPracticePoint={handleStartSinglePointPractice}
        onDeletePoint={
          selectedPoint?.id.startsWith('gram-') ? handleDeletePoint : undefined
        }
      />

      {/* Add Custom Grammar Drawer */}
      <Drawer
        open={isAddDrawerOpen}
        onClose={() => setIsAddDrawerOpen(false)}
        title="เพิ่มไวยากรณ์เอง"
        subtitle={`${language.name} · ${level.label}`}
        widthClassName="w-full max-w-[480px]"
      >
        <AddGrammarForm
          key={`${level.id}-${nextOrder}`}
          language={language}
          level={level}
          nextOrder={nextOrder}
          onCancel={() => setIsAddDrawerOpen(false)}
          onSaved={async () => {
            await onDataMutated();
            setIsAddDrawerOpen(false);
          }}
        />
      </Drawer>
    </section>
  );
}

export function GrammarWorkspace(props: GrammarWorkspaceProps) {
  return <GrammarWorkspaceInner key={props.level.id} {...props} />;
}
