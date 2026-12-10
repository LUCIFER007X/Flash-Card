import { useMemo } from 'react';
import {
  IconLayers,
  IconPlus,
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

export function DayPackGrid({
  level,
  dayPacks,
  levelCards,
  latestRatings,
  onDrillDay,
  onOpenQuickAdd,
  onOpenBulkImport,
}: DayPackGridProps) {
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
    for (const item of packStatsList) {
      totalCards += item.totalCards;
      totalMastered += item.masteredCount;
      totalWeak += item.weakCount;
      totalDue += item.dueCount;
    }
    return { totalCards, totalMastered, totalWeak, totalDue };
  }, [packStatsList]);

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

      {/* 1px Hairline Grid of Day Packs */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {packStatsList.map((stats) => {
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
              className="flex min-w-0 flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-strong)]"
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
    </div>
  );
}
