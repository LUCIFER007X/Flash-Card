import { useMemo, useRef, useState } from 'react';
import { AudioEqualizer } from '@/components/AudioEqualizer';
import { Drawer } from '@/components/Drawer';
import {
  IconAlertCircle,
  IconCheck,
  IconDatabase,
  IconEdit,
  IconNote,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconStar,
  IconTrash,
  IconUpload,
  IconVolume,
  IconX,
} from '@/components/Icons';
import { isWeakCard } from '@/domain/srs';
import type {
  Card,
  CardSrsStateName,
  DayPack,
  Language,
  Level,
  RatingValue,
} from '@/domain/types';
import { useAudioTts } from '@/hooks/useAudioTts';
import { deleteCard, toggleCardBookmark, updateCard } from '@/storage/repositories';

export interface WordVaultViewProps {
  language: Language;
  levels: Level[];
  selectedLevel: Level;
  allLanguageCards: Card[];
  allLanguageDayPacks: DayPack[];
  latestRatingsByLevel: Record<string, Record<string, RatingValue>>;
  onOpenQuickAdd: (dayPackId?: string) => void;
  onOpenBulkImport: () => void;
  onDataMutated: () => Promise<void>;
}

type ScopeFilter = 'level' | 'all';
type StatusFilter = 'all' | 'Bookmarked' | 'New' | 'Learning' | 'Review' | 'Weak';

const STATUS_PILLS: ReadonlyArray<{ id: StatusFilter; label: string }> = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'Bookmarked', label: 'ปักหมุด' },
  { id: 'New', label: 'New' },
  { id: 'Learning', label: 'Learning' },
  { id: 'Review', label: 'Review' },
  { id: 'Weak', label: 'Weak' },
];

function getStatusBadgeStyle(
  state: CardSrsStateName,
  weak: boolean,
): { label: string; style: React.CSSProperties } {
  if (state === 'New') {
    return {
      label: 'New',
      style: {
        color: 'var(--ink-secondary)',
        backgroundColor: 'var(--bg-surface-alt)',
        borderColor: 'var(--border-hairline)',
      },
    };
  }
  if (state === 'Learning' || state === 'Relearning') {
    return {
      label: state,
      style: {
        color: 'var(--status-hard-fg)',
        backgroundColor: 'var(--status-hard-bg)',
        borderColor: 'var(--status-hard-border)',
      },
    };
  }
  if (weak) {
    return {
      label: 'Review · Weak',
      style: {
        color: 'var(--status-again-fg)',
        backgroundColor: 'var(--status-again-bg)',
        borderColor: 'var(--status-again-border)',
      },
    };
  }
  return {
    label: 'Review',
    style: {
      color: 'var(--status-good-fg)',
      backgroundColor: 'var(--status-good-bg)',
      borderColor: 'var(--status-good-border)',
    },
  };
}

interface EditCardFormProps {
  card: Card;
  levelDayPacks: DayPack[];
  levelLabel: string;
  onCancel: () => void;
  onSaved: () => Promise<void>;
}

function EditCardForm({
  card,
  levelDayPacks,
  levelLabel,
  onCancel,
  onSaved,
}: EditCardFormProps) {
  const [word, setWord] = useState(card.word);
  const [reading, setReading] = useState(card.reading);
  const [pos, setPos] = useState(card.pos);
  const [meaning, setMeaning] = useState(card.meaning);
  const [example, setExample] = useState(card.example);
  const [exampleTrans, setExampleTrans] = useState(card.exampleTrans);
  const [note, setNote] = useState(card.note ?? '');
  const [dayPackId, setDayPackId] = useState(card.dayPackId);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const sortedPacks = useMemo(
    () => [...levelDayPacks].sort((a, b) => a.dayNumber - b.dayNumber),
    [levelDayPacks],
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedWord = word.trim();
    const trimmedMeaning = meaning.trim();

    if (!trimmedWord || !trimmedMeaning) {
      setError('กรุณาระบุทั้งคำศัพท์และความหมายก่อนบันทึก');
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      const trimmedNote = note.trim();
      await updateCard(card.id, {
        word: trimmedWord,
        reading: reading.trim(),
        pos: pos.trim(),
        meaning: trimmedMeaning,
        example: example.trim(),
        exampleTrans: exampleTrans.trim(),
        note: trimmedNote.length > 0 ? trimmedNote : undefined,
        dayPackId,
      });
      await onSaved();
    } catch {
      setError('ไม่สามารถบันทึกการแก้ไขได้ กรุณาลองใหม่อีกครั้ง');
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[var(--radius-sm)] border px-3 py-2.5 text-xs"
          style={{
            color: 'var(--status-again-fg)',
            backgroundColor: 'var(--status-again-bg)',
            borderColor: 'var(--status-again-border)',
          }}
        >
          <IconAlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="edit-card-daypack" className="text-xs font-medium text-[var(--ink-secondary)]">
          ชุดรายวัน ({levelLabel})
        </label>
        <select
          id="edit-card-daypack"
          value={dayPackId}
          onChange={(e) => setDayPackId(e.target.value)}
          className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
        >
          {sortedPacks.map((pack) => (
            <option key={pack.id} value={pack.id}>
              Day {pack.dayNumber}
              {pack.title ? ` — ${pack.title}` : ''}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="edit-card-word" className="text-xs font-medium text-[var(--ink-secondary)]">
          คำศัพท์ <span style={{ color: 'var(--status-again-fg)' }}>*</span>
        </label>
        <input
          id="edit-card-word"
          type="text"
          value={word}
          onChange={(e) => {
            setWord(e.target.value);
            if (error) setError(null);
          }}
          aria-invalid={Boolean(error && !word.trim())}
          className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="edit-card-reading"
            className="text-xs font-medium text-[var(--ink-secondary)]"
          >
            คำอ่าน (Furigana / IPA / Romanization)
          </label>
          <input
            id="edit-card-reading"
            type="text"
            value={reading}
            onChange={(e) => setReading(e.target.value)}
            className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-card-pos" className="text-xs font-medium text-[var(--ink-secondary)]">
            ชนิดคำ (Part of Speech)
          </label>
          <input
            id="edit-card-pos"
            type="text"
            value={pos}
            onChange={(e) => setPos(e.target.value)}
            placeholder="เช่น นาม, กริยา, adj."
            className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="edit-card-meaning"
          className="text-xs font-medium text-[var(--ink-secondary)]"
        >
          ความหมาย <span style={{ color: 'var(--status-again-fg)' }}>*</span>
        </label>
        <input
          id="edit-card-meaning"
          type="text"
          value={meaning}
          onChange={(e) => {
            setMeaning(e.target.value);
            if (error) setError(null);
          }}
          aria-invalid={Boolean(error && !meaning.trim())}
          className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="edit-card-example"
          className="text-xs font-medium text-[var(--ink-secondary)]"
        >
          ประโยคตัวอย่าง
        </label>
        <textarea
          id="edit-card-example"
          rows={2}
          value={example}
          onChange={(e) => setExample(e.target.value)}
          className="w-full resize-y rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="edit-card-example-trans"
          className="text-xs font-medium text-[var(--ink-secondary)]"
        >
          คำแปลประโยคตัวอย่าง
        </label>
        <textarea
          id="edit-card-example-trans"
          rows={2}
          value={exampleTrans}
          onChange={(e) => setExampleTrans(e.target.value)}
          className="w-full resize-y rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="edit-card-note"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]"
        >
          <IconNote size={13} />
          <span>โน้ตช่วยจำส่วนตัว</span>
        </label>
        <textarea
          id="edit-card-note"
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="จดทริคช่วยจำ รากศัพท์ หรือข้อควรระวัง..."
          className="w-full resize-y rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
        />
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-[var(--border-hairline)] pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="tactile-press rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-50"
        >
          ยกเลิก
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="tactile-press inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-4 py-2 text-xs font-medium disabled:opacity-50"
          style={{
            backgroundColor: 'var(--btn-primary-bg)',
            color: 'var(--btn-primary-fg)',
          }}
        >
          <IconCheck size={14} />
          <span>{isSaving ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}</span>
        </button>
      </div>
    </form>
  );
}

const VAULT_PAGE_SIZE = 50;

export function WordVaultView({
  language,
  levels,
  selectedLevel,
  allLanguageCards,
  allLanguageDayPacks,
  latestRatingsByLevel,
  onOpenQuickAdd,
  onOpenBulkImport,
  onDataMutated,
}: WordVaultViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [scope, setScope] = useState<ScopeFilter>('level');
  const [dayPackFilter, setDayPackFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingBookmarkId, setTogglingBookmarkId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [speakingCardId, setSpeakingCardId] = useState<string | null>(null);

  const { isSupported: audioSupported, isSpeaking, speak, stop: stopAudio } = useAudioTts();

  const handleSpeakCard = (card: Card) => {
    if (!audioSupported) return;
    if (isSpeaking && speakingCardId === card.id) {
      stopAudio();
      setSpeakingCardId(null);
      return;
    }
    setSpeakingCardId(card.id);
    speak(card.word, language.ttsLang, {
      rate: 1,
      voiceURI: language.preferredVoiceURI,
    });
  };

  const searchInputRef = useRef<HTMLInputElement>(null);

  const levelById = useMemo(() => {
    const map = new Map<string, Level>();
    for (const lv of levels) {
      map.set(lv.id, lv);
    }
    return map;
  }, [levels]);

  const dayPackById = useMemo(() => {
    const map = new Map<string, DayPack>();
    for (const pack of allLanguageDayPacks) {
      map.set(pack.id, pack);
    }
    return map;
  }, [allLanguageDayPacks]);

  const availableDayPacks = useMemo(() => {
    const filtered =
      scope === 'level'
        ? allLanguageDayPacks.filter((pack) => pack.levelId === selectedLevel.id)
        : allLanguageDayPacks;

    return [...filtered].sort((a, b) => {
      const orderA = levelById.get(a.levelId)?.order ?? 0;
      const orderB = levelById.get(b.levelId)?.order ?? 0;
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      return a.dayNumber - b.dayNumber;
    });
  }, [allLanguageDayPacks, scope, selectedLevel.id, levelById]);

  const activeDayPackFilter = useMemo(() => {
    if (dayPackFilter === 'all') {
      return 'all';
    }
    const stillExists = availableDayPacks.some((pack) => pack.id === dayPackFilter);
    return stillExists ? dayPackFilter : 'all';
  }, [dayPackFilter, availableDayPacks]);

  const scopedCards = useMemo(() => {
    const base =
      scope === 'level'
        ? allLanguageCards.filter((card) => card.levelId === selectedLevel.id)
        : allLanguageCards;

    if (activeDayPackFilter === 'all') {
      return base;
    }
    return base.filter((card) => card.dayPackId === activeDayPackFilter);
  }, [allLanguageCards, scope, selectedLevel.id, activeDayPackFilter]);

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      all: scopedCards.length,
      Bookmarked: 0,
      New: 0,
      Learning: 0,
      Review: 0,
      Weak: 0,
    };

    for (const card of scopedCards) {
      const lastRating = latestRatingsByLevel[card.levelId]?.[card.id];
      if (card.bookmarked) {
        counts.Bookmarked += 1;
      }
      if (card.srs.state === 'New') {
        counts.New += 1;
      } else if (card.srs.state === 'Learning' || card.srs.state === 'Relearning') {
        counts.Learning += 1;
      } else if (card.srs.state === 'Review') {
        counts.Review += 1;
      }
      if (isWeakCard(card.srs, lastRating)) {
        counts.Weak += 1;
      }
    }
    return counts;
  }, [scopedCards, latestRatingsByLevel]);

  const filteredCards = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return scopedCards.filter((card) => {
      const lastRating = latestRatingsByLevel[card.levelId]?.[card.id];
      if (statusFilter === 'Bookmarked' && !card.bookmarked) {
        return false;
      }
      if (statusFilter === 'New' && card.srs.state !== 'New') {
        return false;
      }
      if (
        statusFilter === 'Learning' &&
        card.srs.state !== 'Learning' &&
        card.srs.state !== 'Relearning'
      ) {
        return false;
      }
      if (statusFilter === 'Review' && card.srs.state !== 'Review') {
        return false;
      }
      if (statusFilter === 'Weak' && !isWeakCard(card.srs, lastRating)) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return (
        card.word.toLowerCase().includes(normalizedQuery) ||
        card.reading.toLowerCase().includes(normalizedQuery) ||
        card.meaning.toLowerCase().includes(normalizedQuery) ||
        card.example.toLowerCase().includes(normalizedQuery) ||
        (card.note?.toLowerCase().includes(normalizedQuery) ?? false)
      );
    });
  }, [scopedCards, latestRatingsByLevel, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredCards.length / VAULT_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * VAULT_PAGE_SIZE;
  const visibleCards = useMemo(
    () => filteredCards.slice(pageStart, pageStart + VAULT_PAGE_SIZE),
    [filteredCards, pageStart],
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    activeDayPackFilter !== 'all' ||
    statusFilter !== 'all';

  const totalInScope =
    scope === 'level'
      ? allLanguageCards.filter((c) => c.levelId === selectedLevel.id).length
      : allLanguageCards.length;

  function handleResetFilters() {
    setSearchQuery('');
    setDayPackFilter('all');
    setStatusFilter('all');
    setPage(1);
    searchInputRef.current?.focus();
  }

  async function handleToggleBookmark(card: Card) {
    if (togglingBookmarkId === card.id) return;
    setActionError(null);
    setTogglingBookmarkId(card.id);
    try {
      await toggleCardBookmark(card.id);
      await onDataMutated();
    } catch {
      setActionError('ไม่สามารถอัปเดตสถานะปักหมุดได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setTogglingBookmarkId(null);
    }
  }

  async function handleConfirmDelete(cardId: string) {
    setActionError(null);
    setDeletingId(cardId);
    try {
      await deleteCard(cardId);
      setConfirmDeleteId(null);
      await onDataMutated();
    } catch {
      setActionError('ไม่สามารถลบคำศัพท์ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setDeletingId(null);
    }
  }

  const editingLevelPacks = useMemo(() => {
    if (!editingCard) {
      return [];
    }
    return allLanguageDayPacks.filter((pack) => pack.levelId === editingCard.levelId);
  }, [editingCard, allLanguageDayPacks]);

  return (
    <section aria-label="คลังคำศัพท์" className="flex min-w-0 flex-col gap-4">
      {/* Top Action & Search Toolbar */}
      <div className="liquid-glass-card flex flex-col gap-3 rounded-[var(--radius-md)] p-3 sm:p-4">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Stable instant search input */}
          <div className="relative min-w-0 flex-1 lg:max-w-md">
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
              placeholder={`ค้นหาคำศัพท์, คำอ่าน, ความหมาย หรือประโยคตัวอย่าง (${language.code})...`}
              aria-label="ค้นหาคำศัพท์ในคลัง"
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
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-[var(--radius-sm)] p-1 text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
              >
                <IconX size={14} />
              </button>
            )}
          </div>

          {/* Primary Vault Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onOpenQuickAdd(activeDayPackFilter !== 'all' ? activeDayPackFilter : undefined)
              }
              className="tactile-press inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-3 py-2 text-xs font-medium"
              style={{
                backgroundColor: 'var(--btn-primary-bg)',
                color: 'var(--btn-primary-fg)',
              }}
            >
              <IconPlus size={15} />
              <span>เพิ่มคำศัพท์</span>
            </button>

            <button
              type="button"
              onClick={onOpenBulkImport}
              className="tactile-press inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)]"
            >
              <IconUpload size={15} />
              <span>นำเข้า TSV/CSV</span>
            </button>
          </div>
        </div>

        {/* Filter Bar: Scope + Day Pack Dropdown + Status Pills */}
        <div className="flex flex-col gap-2.5 border-t border-[var(--border-hairline)] pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Scope Toggle */}
            <div
              role="group"
              aria-label="ขอบเขตระดับภาษา"
              className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] p-0.5"
            >
              <button
                type="button"
                onClick={() => {
                  setScope('level');
                  setPage(1);
                }}
                aria-pressed={scope === 'level'}
                className="rounded-[4px] px-2.5 py-1.5 text-xs font-medium transition-colors"
                style={
                  scope === 'level'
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
                ระดับนี้ ({selectedLevel.label})
              </button>
              <button
                type="button"
                onClick={() => {
                  setScope('all');
                  setPage(1);
                }}
                aria-pressed={scope === 'all'}
                className="rounded-[4px] px-2.5 py-1.5 text-xs font-medium transition-colors"
                style={
                  scope === 'all'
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
                ทุกระดับ
              </button>
            </div>

            {/* Day Pack Dropdown */}
            <label className="sr-only" htmlFor="vault-daypack-filter">
              กรองตามชุดรายวัน
            </label>
            <select
              id="vault-daypack-filter"
              value={activeDayPackFilter}
              onChange={(e) => {
                setDayPackFilter(e.target.value);
                setPage(1);
              }}
              className="max-w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)]"
            >
              <option value="all">ทุก Day ({availableDayPacks.length} ชุด)</option>
              {availableDayPacks.map((pack) => {
                const lvLabel = levelById.get(pack.levelId)?.label ?? pack.levelId;
                const prefix = scope === 'all' ? `${lvLabel} · ` : '';
                return (
                  <option key={pack.id} value={pack.id}>
                    {prefix}Day {pack.dayNumber}
                    {pack.title ? ` — ${pack.title}` : ''}
                  </option>
                );
              })}
            </select>

            <span className="ml-auto text-xs text-[var(--ink-secondary)] tabular-nums">
              แสดง {filteredCards.length} จาก {totalInScope} คำ
            </span>
          </div>

          {/* Status Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="กรองตามสถานะ SRS">
            {STATUS_PILLS.map((pill) => {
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
                  {pill.id === 'Bookmarked' && (
                    <IconStar
                      size={12}
                      filled={active || statusCounts.Bookmarked > 0}
                      className={active ? 'text-[var(--accent-primary)]' : 'text-[var(--action-orange)]'}
                    />
                  )}
                  <span>{pill.label}</span>
                  <span className="tabular-nums opacity-80">{statusCounts[pill.id]}</span>
                </button>
              );
            })}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="ml-1 inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
              >
                <IconRefresh size={13} />
                <span>ล้างตัวกรอง</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border px-3 py-2.5 text-xs"
          style={{
            color: 'var(--status-again-fg)',
            backgroundColor: 'var(--status-again-bg)',
            borderColor: 'var(--status-again-border)',
          }}
        >
          <div className="flex items-center gap-2">
            <IconAlertCircle size={16} className="shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="ปิดข้อความแจ้งเตือน"
            className="rounded p-1 hover:opacity-80"
          >
            <IconX size={14} />
          </button>
        </div>
      )}

      {/* Results Area: Empty States or Table/List */}
      {filteredCards.length === 0 ? (
        <div className="liquid-glass-card flex flex-col items-center justify-center gap-3 rounded-[var(--radius-md)] px-5 py-12 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)]">
            <IconDatabase size={18} />
          </div>
          {totalInScope === 0 ? (
            <>
              <div className="space-y-1">
                <p className="text-sm font-medium text-[var(--ink-primary)]">
                  ยังไม่มีคำศัพท์ใน{scope === 'level' ? `ระดับ ${selectedLevel.label}` : `ภาษา ${language.name}`}
                </p>
                <p className="measure-prose text-xs text-[var(--ink-secondary)]">
                  เริ่มต้นด้วยการเพิ่มคำศัพท์ทีละคำ หรือวางรายการ TSV/CSV เพื่อแบ่งเป็นชุดรายวันอัตโนมัติ
                </p>
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenQuickAdd()}
                  className="tactile-press inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-3.5 py-2 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--btn-primary-bg)',
                    color: 'var(--btn-primary-fg)',
                  }}
                >
                  <IconPlus size={14} />
                  <span>เพิ่มคำศัพท์แรก</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenBulkImport}
                  className="tactile-press inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)]"
                >
                  <IconUpload size={14} />
                  <span>นำเข้า TSV/CSV</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1">
                <p className="text-sm font-medium text-[var(--ink-primary)]">
                  ไม่พบคำศัพท์ที่ตรงกับตัวกรอง
                </p>
                <p className="measure-prose text-xs text-[var(--ink-secondary)]">
                  ลองเปลี่ยนคำค้นหา สถานะ หรือล้างตัวกรองเพื่อดูคำศัพท์ทั้งหมดในขอบเขตนี้
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="tactile-press mt-1 inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)]"
              >
                <IconRefresh size={14} />
                <span>ล้างตัวกรอง</span>
              </button>
            </>
          )}
        </div>
      ) : (
        <div
          key={`vault-list-${scope}-${statusFilter}-${safePage}`}
          className="liquid-glass-card view-enter overflow-hidden rounded-[var(--radius-md)]"
        >
          {/* Desktop Hairline Table (>= 768px) */}
          <div className="hidden md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-xs font-medium text-[var(--ink-secondary)]">
                  <th scope="col" className="px-4 py-2.5">
                    คำศัพท์ / คำอ่าน
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    ความหมาย / ชนิดคำ
                  </th>
                  <th scope="col" className="w-32 px-4 py-2.5">
                    ระดับ / ชุด
                  </th>
                  <th scope="col" className="w-32 px-4 py-2.5">
                    สถานะ
                  </th>
                  <th scope="col" className="w-40 px-4 py-2.5 text-right">
                    จัดการ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {visibleCards.map((card) => {
                  const pack = dayPackById.get(card.dayPackId);
                  const lv = levelById.get(card.levelId);
                  const lastRating = latestRatingsByLevel[card.levelId]?.[card.id];
                  const weak = isWeakCard(card.srs, lastRating);
                  const badge = getStatusBadgeStyle(card.srs.state, weak);
                  const isConfirming = confirmDeleteId === card.id;
                  const isDeleting = deletingId === card.id;

                  return (
                    <tr
                      key={card.id}
                      className="align-top transition-colors hover:bg-[var(--bg-hover)]"
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[var(--ink-primary)]">{card.word}</div>
                        {card.reading && (
                          <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                            {card.reading}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="text-sm text-[var(--ink-primary)]">{card.meaning}</span>
                          {card.pos && (
                            <span className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-1.5 py-0.5 text-xs text-[var(--ink-secondary)]">
                              {card.pos}
                            </span>
                          )}
                        </div>
                        {card.example && (
                          <p className="mt-1 line-clamp-1 max-w-[46ch] text-xs text-[var(--ink-hint)]">
                            {card.example}
                          </p>
                        )}
                        {card.note && card.note.trim().length > 0 && (
                          <p
                            title={card.note}
                            className="mt-1 inline-flex max-w-[46ch] items-center gap-1 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-1.5 py-0.5 text-[11px] text-[var(--ink-secondary)]"
                          >
                            <IconNote size={11} className="shrink-0 text-[var(--accent-primary)]" />
                            <span className="truncate">{card.note}</span>
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
                          {lv?.label ?? card.levelId} · Day {pack?.dayNumber ?? '—'}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className="inline-flex items-center rounded-[4px] border px-2 py-0.5 text-xs font-medium"
                          style={badge.style}
                        >
                          {badge.label}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-right">
                        {isConfirming ? (
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(card.id)}
                              disabled={isDeleting}
                              className="rounded-[var(--radius-sm)] border px-2 py-1 text-xs font-medium disabled:opacity-50"
                              style={{
                                color: 'var(--status-again-fg)',
                                backgroundColor: 'var(--status-again-bg)',
                                borderColor: 'var(--status-again-border)',
                              }}
                            >
                              {isDeleting ? 'กำลังลบ...' : 'ยืนยันลบ'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              disabled={isDeleting}
                              className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]"
                            >
                              ยกเลิก
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              disabled={togglingBookmarkId === card.id}
                              onClick={() => void handleToggleBookmark(card)}
                              aria-pressed={Boolean(card.bookmarked)}
                              aria-label={
                                card.bookmarked
                                  ? `เลิกปักหมุดคำศัพท์ ${card.word}`
                                  : `ปักหมุดคำศัพท์ ${card.word}`
                              }
                              title={card.bookmarked ? 'เลิกปักหมุด' : 'ปักหมุดคำศัพท์'}
                              className={`tactile-press inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border transition-colors disabled:opacity-50 ${
                                card.bookmarked
                                  ? 'border-[var(--status-hard-border)] bg-[var(--status-hard-bg)] text-[var(--action-orange)]'
                                  : 'border-transparent text-[var(--ink-hint)] hover:border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
                              }`}
                            >
                              <IconStar size={15} filled={Boolean(card.bookmarked)} />
                            </button>
                            {audioSupported && (
                              <button
                                type="button"
                                onClick={() => handleSpeakCard(card)}
                                aria-label={`ฟังเสียงคำศัพท์ ${card.word}`}
                                title="ฟังเสียงออกเสียง"
                                className={`tactile-press inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border transition-colors ${
                                  isSpeaking && speakingCardId === card.id
                                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                    : 'border-transparent text-[var(--ink-secondary)] hover:border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
                                }`}
                              >
                                {isSpeaking && speakingCardId === card.id ? (
                                  <AudioEqualizer size="sm" />
                                ) : (
                                  <IconVolume size={15} />
                                )}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteId(null);
                                setEditingCard(card);
                              }}
                              aria-label={`แก้ไขคำศัพท์ ${card.word}`}
                              className="rounded-[var(--radius-sm)] border border-transparent p-1.5 text-[var(--ink-secondary)] hover:border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
                            >
                              <IconEdit size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(card.id)}
                              aria-label={`ลบคำศัพท์ ${card.word}`}
                              className="rounded-[var(--radius-sm)] border border-transparent p-1.5 text-[var(--ink-secondary)] hover:border-[var(--status-again-border)] hover:bg-[var(--status-again-bg)] hover:text-[var(--status-again-fg)]"
                            >
                              <IconTrash size={15} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Row List (< 768px, zero horizontal overflow at 390px) */}
          <ul className="divide-y divide-[var(--border-hairline)] md:hidden">
            {visibleCards.map((card) => {
              const pack = dayPackById.get(card.dayPackId);
              const lv = levelById.get(card.levelId);
              const lastRating = latestRatingsByLevel[card.levelId]?.[card.id];
              const weak = isWeakCard(card.srs, lastRating);
              const badge = getStatusBadgeStyle(card.srs.state, weak);
              const isConfirming = confirmDeleteId === card.id;
              const isDeleting = deletingId === card.id;

              return (
                <li key={card.id} className="flex min-w-0 flex-col gap-2 px-3.5 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="break-words text-base font-semibold text-[var(--ink-primary)]">
                        {card.word}
                      </div>
                      {card.reading && (
                        <div className="break-words text-xs text-[var(--ink-secondary)]">
                          {card.reading}
                        </div>
                      )}
                    </div>
                    <span
                      className="shrink-0 rounded-[4px] border px-2 py-0.5 text-xs font-medium"
                      style={badge.style}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-1.5">
                    <span className="break-words text-sm text-[var(--ink-primary)]">
                      {card.meaning}
                    </span>
                    {card.pos && (
                      <span className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-1.5 py-0.5 text-xs text-[var(--ink-secondary)]">
                        {card.pos}
                      </span>
                    )}
                  </div>

                  {card.example && (
                    <p className="break-words text-xs text-[var(--ink-hint)]">{card.example}</p>
                  )}

                  {card.note && card.note.trim().length > 0 && (
                    <p className="m-0 inline-flex max-w-full items-center gap-1 self-start rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 text-xs text-[var(--ink-secondary)]">
                      <IconNote size={12} className="shrink-0 text-[var(--accent-primary)]" />
                      <span className="line-clamp-1 break-words">{card.note}</span>
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="inline-flex items-center rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
                      {lv?.label ?? card.levelId} · Day {pack?.dayNumber ?? '—'}
                    </span>

                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleConfirmDelete(card.id)}
                          disabled={isDeleting}
                          className="rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium disabled:opacity-50"
                          style={{
                            color: 'var(--status-again-fg)',
                            backgroundColor: 'var(--status-again-bg)',
                            borderColor: 'var(--status-again-border)',
                          }}
                        >
                          {isDeleting ? 'กำลังลบ...' : 'ยืนยันลบ'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={isDeleting}
                          className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--ink-secondary)]"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          disabled={togglingBookmarkId === card.id}
                          onClick={() => void handleToggleBookmark(card)}
                          aria-pressed={Boolean(card.bookmarked)}
                          aria-label={
                            card.bookmarked
                              ? `เลิกปักหมุดคำศัพท์ ${card.word}`
                              : `ปักหมุดคำศัพท์ ${card.word}`
                          }
                          className={`tactile-press inline-flex cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border px-2 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
                            card.bookmarked
                              ? 'border-[var(--status-hard-border)] bg-[var(--status-hard-bg)] text-[var(--action-orange)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-hint)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          <IconStar size={13} filled={Boolean(card.bookmarked)} />
                        </button>
                        {audioSupported && (
                          <button
                            type="button"
                            onClick={() => handleSpeakCard(card)}
                            aria-label={`ฟังเสียงคำศัพท์ ${card.word}`}
                            className={`tactile-press inline-flex cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium transition-colors ${
                              isSpeaking && speakingCardId === card.id
                                ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-hover)]'
                            }`}
                          >
                            {isSpeaking && speakingCardId === card.id ? (
                              <AudioEqualizer size="sm" />
                            ) : (
                              <IconVolume size={13} />
                            )}
                            <span>{isSpeaking && speakingCardId === card.id ? 'หยุด' : 'ฟังเสียง'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            setEditingCard(card);
                          }}
                          className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)]"
                        >
                          <IconEdit size={13} />
                          <span>แก้ไข</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(card.id)}
                          className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--status-again-border)] hover:bg-[var(--status-again-bg)] hover:text-[var(--status-again-fg)]"
                        >
                          <IconTrash size={13} />
                          <span>ลบ</span>
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Pagination Footer */}
          {totalPages > 1 && (
            <nav
              aria-label="เปลี่ยนหน้าคลังคำศัพท์"
              className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-4 py-2.5 text-xs"
            >
              <span className="tabular-nums text-[var(--ink-secondary)]">
                แสดงลำดับ {pageStart + 1}–{Math.min(pageStart + VAULT_PAGE_SIZE, filteredCards.length)} จาก{' '}
                {filteredCards.length} คำ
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
                <span className="px-2 tabular-nums text-[var(--ink-secondary)]">
                  หน้า {safePage} / {totalPages}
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

      {/* Edit Card Drawer */}
      <Drawer
        open={editingCard !== null}
        onClose={() => setEditingCard(null)}
        title="แก้ไขคำศัพท์"
        subtitle={
          editingCard
            ? `${language.name} · ${levelById.get(editingCard.levelId)?.label ?? editingCard.levelId}`
            : undefined
        }
      >
        {editingCard && (
          <EditCardForm
            key={editingCard.id}
            card={editingCard}
            levelDayPacks={editingLevelPacks}
            levelLabel={levelById.get(editingCard.levelId)?.label ?? editingCard.levelId}
            onCancel={() => setEditingCard(null)}
            onSaved={async () => {
              await onDataMutated();
              setEditingCard(null);
            }}
          />
        )}
      </Drawer>
    </section>
  );
}
