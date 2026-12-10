import { useMemo, useState } from 'react';
import {
  IconLayers,
  IconPlus,
  IconRefresh,
  IconTarget,
  IconUpload,
} from '@/components/Icons';
import { ProgressBar } from '@/components/ProgressBar';
import { computeDayPackStats } from '@/domain/dayPack';
import type {
  Card,
  DayPack,
  DayPackStats,
  Level,
  RatingValue,
} from '@/domain/types';

export interface DayPackGridProps {
  level: Level;
  dayPacks: DayPack[];
  levelCards: Card[];
  latestRatings: Record<string, RatingValue>;
  onDrillDay: (dayPackId: string, mode: 'all' | 'weak') => void;
  onOpenQuickAdd: (dayPackId?: string) => void;
  onOpenBulkImport: () => void;
}

function renderStatusBadge(stats: DayPackStats) {
  if (stats.status === 'mastered') {
    return (
      <span
        className="inline-flex shrink-0 items-center rounded-[var(--radius-sm)] border px-2 py-0.5 text-xs font-medium tabular-nums"
        style={{
          color: 'var(--status-good-fg)',
          backgroundColor: 'var(--status-good-bg)',
          borderColor: 'var(--status-good-border)',
        }}
      >
        แม่นครบ {stats.masteredCount}/{stats.totalCards}
      </span>
    );
  }

  if (stats.status === 'in-progress') {
    return (
      <span className="inline-flex shrink-0 items-center rounded-[var(--radius-sm)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--accent-primary)] tabular-nums">
        กำลังฝึก {stats.masteredCount}/{stats.totalCards}
      </span>
    );
  }

  return (
    <span className="inline-flex shrink-0 items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)]">
      ยังไม่เริ่ม
    </span>
  );
}

type PackFilter = 'all' | 'in-progress' | 'not-started' | 'mastered';

const PACKS_PER_PAGE = 24;

export function DayPackGrid({
  level,
  dayPacks,
  levelCards,
  latestRatings,
  onDrillDay,
  onOpenQuickAdd,
  onOpenBulkImport,
}: DayPackGridProps) {
  const [statusFilter, setStatusFilter] = useState<PackFilter>('all');
  const [daySearch, setDaySearch] = useState('');
  const [page, setPage] = useState(1);

  const packStatsList = useMemo(() => {
    const cardsByPackId = new Map<string, Card[]>();
    for (const card of levelCards) {
      const bucket = cardsByPackId.get(card.dayPackId);
      if (bucket) {
        bucket.push(card);
      } else {
        cardsByPackId.set(card.dayPackId, [card]);
      }
    }

    const sortedPacks = [...dayPacks].sort((a, b) => a.dayNumber - b.dayNumber);
    return sortedPacks.map((pack) =>
      computeDayPackStats(pack, cardsByPackId.get(pack.id) ?? [], latestRatings),
    );
  }, [dayPacks, levelCards, latestRatings]);

  const summary = useMemo(() => {
    let totalCards = 0;
    let totalMastered = 0;
    let totalWeak = 0;
    let totalDue = 0;
    let inProgressPacks = 0;
    let notStartedPacks = 0;
    let masteredPacks = 0;
    for (const item of packStatsList) {
      totalCards += item.totalCards;
      totalMastered += item.masteredCount;
      totalWeak += item.weakCount;
      totalDue += item.dueCount;
      if (item.status === 'in-progress') inProgressPacks += 1;
      else if (item.status === 'mastered') masteredPacks += 1;
      else notStartedPacks += 1;
    }
    return {
      totalCards,
      totalMastered,
      totalWeak,
      totalDue,
      inProgressPacks,
      notStartedPacks,
      masteredPacks,
    };
  }, [packStatsList]);

  const filteredPacks = useMemo(() => {
    const q = daySearch.trim().toLowerCase();
    return packStatsList.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const dayText = `day ${item.dayPack.dayNumber}`;
      const numText = String(item.dayPack.dayNumber);
      const titleText = (item.dayPack.title ?? '').toLowerCase();
      return dayText.includes(q) || numText === q || titleText.includes(q);
    });
  }, [packStatsList, statusFilter, daySearch]);

  const totalPages = Math.max(1, Math.ceil(filteredPacks.length / PACKS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * PACKS_PER_PAGE;
  const visiblePacks = useMemo(
    () => filteredPacks.slice(pageStart, pageStart + PACKS_PER_PAGE),
    [filteredPacks, pageStart],
  );

  if (packStatsList.length === 0) {
    return (
      <section
        aria-label="ชุดคำศัพท์รายวันว่าง"
        className="flex flex-col items-center gap-4 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-12 text-center"
      >
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)]">
          <IconLayers size={22} />
        </span>

        <div className="space-y-1.5">
          <h2 className="m-0 text-lg font-semibold text-[var(--ink-primary)]">
            ยังไม่มีชุดคำศัพท์รายวันในระดับ {level.label}
          </h2>
          <p className="measure-prose mx-auto m-0 text-sm text-[var(--ink-secondary)]">
            เพิ่มคำศัพท์ใหม่หรือนำเข้าชุดคำศัพท์ ระบบจะแบ่งเป็นชุดละ 10 คำ (Day 1, Day 2, …)
            ให้อัตโนมัติโดยไม่ซ้ำกัน
          </p>
        </div>

        <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenQuickAdd()}
            className="tactile-press inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-4 py-2 text-sm font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
          >
            <IconPlus size={16} />
            <span>เพิ่มคำศัพท์</span>
          </button>

          <button
            type="button"
            onClick={onOpenBulkImport}
            className="tactile-press inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]"
          >
            <IconUpload size={16} />
            <span>นำเข้าชุดคำศัพท์</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header summary & quick actions */}
      <div className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <p className="m-0 text-sm font-semibold text-[var(--ink-primary)]">
            ชุดคำศัพท์รายวัน · {level.label}
          </p>
          <p className="m-0 text-xs text-[var(--ink-secondary)] tabular-nums">
            {packStatsList.length} ชุด · {summary.totalCards} คำ · แม่นแล้ว{' '}
            {summary.totalMastered}/{summary.totalCards} · ถึงกำหนด {summary.totalDue} ·
            ยังไม่แม่น {summary.totalWeak}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenQuickAdd()}
            className="tactile-press inline-flex min-h-[34px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]"
          >
            <IconPlus size={14} />
            <span>เพิ่มคำศัพท์</span>
          </button>

          <button
            type="button"
            onClick={onOpenBulkImport}
            className="tactile-press inline-flex min-h-[34px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
          >
            <IconUpload size={14} />
            <span>นำเข้าชุดคำศัพท์</span>
          </button>
        </div>
      </div>

      {/* Filter & Jump bar (scales cleanly for levels with 50–300 Day Packs) */}
      {packStatsList.length > 6 && (
        <div className="flex flex-col gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="กรองชุดรายวันตามสถานะ">
            {(
              [
                { id: 'all', label: 'ทั้งหมด', count: packStatsList.length },
                { id: 'in-progress', label: 'กำลังฝึก', count: summary.inProgressPacks },
                { id: 'not-started', label: 'ยังไม่เริ่ม', count: summary.notStartedPacks },
                { id: 'mastered', label: 'แม่นครบ', count: summary.masteredPacks },
              ] as const
            ).map((pill) => {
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
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span>{pill.label}</span>
                  <span className="tabular-nums opacity-80">{pill.count}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="daypack-jump-input" className="sr-only">
              ค้นหาหมายเลข Day หรือชื่อหัวข้อ
            </label>
            <input
              id="daypack-jump-input"
              type="search"
              value={daySearch}
              onChange={(e) => {
                setDaySearch(e.target.value);
                setPage(1);
              }}
              placeholder="ไปที่ Day เช่น 15..."
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)] sm:w-44"
            />
            {(statusFilter !== 'all' || daySearch.trim().length > 0) && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setDaySearch('');
                  setPage(1);
                }}
                aria-label="ล้างตัวกรองชุดรายวัน"
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
              >
                <IconRefresh size={13} />
                <span>ล้าง</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 1px Hairline Grid of Day Packs */}
      {visiblePacks.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-10 text-center">
          <p className="m-0 text-sm font-medium text-[var(--ink-primary)]">
            ไม่พบชุดรายวันที่ตรงกับตัวกรอง
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setDaySearch('');
              setPage(1);
            }}
            className="tactile-press mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)]"
          >
            <IconRefresh size={13} />
            <span>แสดงชุดรายวันทั้งหมด</span>
          </button>
        </div>
      ) : (
        <div
          key={`day-grid-${level.id}-${statusFilter}-${safePage}`}
          className="view-enter grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visiblePacks.map((stats, idx) => {
          const { dayPack } = stats;
          const masteryPct =
            stats.totalCards > 0
              ? (stats.masteredCount / stats.totalCards) * 100
              : 0;
          const hasWeakWords = stats.weakCount > 0;
          const hasAnyWords = stats.totalCards > 0;

          return (
            <article
              key={dayPack.id}
              style={{ '--stagger-index': Math.min(idx, 8) } as React.CSSProperties}
              className="stagger-item card-hover-lift flex min-w-0 flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 hover:border-[var(--border-strong)]"
            >
              {/* Top header */}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <h3 className="m-0 text-base font-semibold text-[var(--ink-primary)] tabular-nums">
                        Day {dayPack.dayNumber}
                      </h3>
                      <span className="text-xs text-[var(--ink-hint)] tabular-nums">
                        {stats.totalCards} คำ
                      </span>
                    </div>
                    {dayPack.title && (
                      <p className="mt-0.5 mb-0 truncate text-xs text-[var(--ink-secondary)]">
                        {dayPack.title}
                      </p>
                    )}
                  </div>

                  {renderStatusBadge(stats)}
                </div>

                {/* Hairline mastery progress bar */}
                <div className="space-y-2">
                  <ProgressBar
                    value={masteryPct}
                    size="hairline"
                    tone={stats.status === 'mastered' ? 'good' : 'accent'}
                    label={`ความแม่นยำ Day ${dayPack.dayNumber}`}
                  />

                  {/* Due & Weak counters */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                    <div className="flex items-center gap-3">
                      <span
                        className={
                          stats.dueCount > 0
                            ? 'font-medium text-[var(--status-hard-fg)]'
                            : 'text-[var(--ink-hint)]'
                        }
                      >
                        Due {stats.dueCount}
                      </span>
                      <span
                        className={
                          hasWeakWords
                            ? 'font-medium text-[var(--status-again-fg)]'
                            : 'text-[var(--ink-hint)]'
                        }
                      >
                        ยังไม่แม่น {stats.weakCount}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenQuickAdd(dayPack.id)}
                      title={`เพิ่มคำศัพท์ลงใน Day ${dayPack.dayNumber}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-hint)] hover:text-[var(--ink-primary)]"
                    >
                      <IconPlus size={12} />
                      <span>เพิ่มคำ</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col gap-2 border-t border-[var(--border-hairline)] pt-3">
                <button
                  type="button"
                  disabled={!hasAnyWords}
                  onClick={() => onDrillDay(dayPack.id, 'all')}
                  className="tactile-press inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-3 py-1.5 text-xs font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45 tabular-nums"
                >
                  <IconLayers size={14} />
                  <span>ฝึกทั้งชุด ({stats.totalCards})</span>
                </button>

                <button
                  type="button"
                  disabled={!hasWeakWords}
                  onClick={() => onDrillDay(dayPack.id, 'weak')}
                  title={
                    hasWeakWords
                      ? `ฝึกซ่อมเฉพาะ ${stats.weakCount} คำที่ยังไม่แม่นใน Day ${dayPack.dayNumber}`
                      : 'ไม่มีคำที่ยังไม่แม่นในชุดนี้'
                  }
                  className={`tactile-press inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium tabular-nums ${
                    hasWeakWords
                      ? 'border-[var(--border-strong)] bg-[var(--bg-surface-alt)] text-[var(--ink-primary)] hover:bg-[var(--bg-hover)]'
                      : 'cursor-not-allowed border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-hint)] opacity-60'
                  }`}
                >
                  <IconTarget size={14} />
                  <span>
                    {hasWeakWords
                      ? `ซ่อมคำที่ยังไม่แม่น (${stats.weakCount})`
                      : 'ไม่มีคำต้องซ่อม (0)'}
                  </span>
                </button>
              </div>
            </article>
          );
        })}
        </div>
      )}

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <nav
          aria-label="เปลี่ยนหน้าชุดคำศัพท์รายวัน"
          className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs"
        >
          <span className="tabular-nums text-[var(--ink-secondary)]">
            แสดง Day {pageStart + 1}–{Math.min(pageStart + PACKS_PER_PAGE, filteredPacks.length)} จาก{' '}
            {filteredPacks.length} ชุด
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
  );
}
