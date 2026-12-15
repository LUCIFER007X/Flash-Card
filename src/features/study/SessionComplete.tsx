import { CelebrationConfetti } from '@/components/CelebrationConfetti';
import {
  IconCheckCircle,
  IconChevronRight,
  IconLayers,
  IconRefresh,
  IconShuffle,
  IconUndo,
} from '@/components/Icons';
import { NumberTicker } from '@/components/NumberTicker';
import type { RatingValue } from '@/domain/types';

export interface SessionCompleteProps {
  reviewedCount: number;
  ratingCounts: Record<RatingValue, number>;
  sourceLabel: string;
  modeLabel: string;
  canUndo: boolean;
  remainingDailyCount?: number;
  onUndoLast: () => void;
  onRepeatSession: () => void;
  onShuffleRepeatSession?: () => void;
  onContinueDailyQueue?: () => void;
  onOpenDayPacks: () => void;
  onSelectNextLevel?: () => void;
}

const BREAKDOWN_ITEMS: readonly {
  rating: RatingValue;
  label: string;
  fgVar: string;
  bgVar: string;
  borderVar: string;
}[] = [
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

export function SessionComplete({
  reviewedCount,
  ratingCounts,
  sourceLabel,
  modeLabel,
  canUndo,
  remainingDailyCount = 0,
  onUndoLast,
  onRepeatSession,
  onShuffleRepeatSession,
  onContinueDailyQueue,
  onOpenDayPacks,
  onSelectNextLevel,
}: SessionCompleteProps) {
  return (
    <section
      aria-label="สรุปผลการทบทวน"
      className="liquid-glass-card w-full rounded-[var(--radius-lg)] p-6 sm:p-8"
    >
      <CelebrationConfetti />
      {/* Header */}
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
              จบรอบทบทวนแล้ว
            </h2>
            <p className="mt-1 mb-0 text-sm text-[var(--ink-secondary)]">
              {sourceLabel} · โหมด{modeLabel}
            </p>
          </div>
        </div>

        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-semibold text-[var(--ink-primary)] tabular-nums">
            <NumberTicker value={reviewedCount} />
          </span>
          <span className="text-sm text-[var(--ink-secondary)]">คำที่ทบทวน</span>
        </div>
      </div>

      {/* Rating breakdown */}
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
                {ratingCounts[item.rating]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[var(--border-hairline)] pt-5">
        {remainingDailyCount > 0 && onContinueDailyQueue && (
          <button
            type="button"
            onClick={onContinueDailyQueue}
            className="tactile-press inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-4 py-2 text-sm font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
          >
            <IconRefresh size={16} />
            <span className="tabular-nums">
              ทำคิวประจำวันต่อ ({remainingDailyCount})
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onRepeatSession}
          className={`tactile-press inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-4 py-2 text-sm font-medium ${
            remainingDailyCount > 0 && onContinueDailyQueue
              ? 'border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]'
              : 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]'
          }`}
        >
          <IconRefresh size={16} />
          <span>ทบทวนรอบนี้ซ้ำ</span>
        </button>

        {onShuffleRepeatSession && (
          <button
            type="button"
            onClick={onShuffleRepeatSession}
            className="tactile-press inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2 text-sm font-medium text-[var(--accent-primary)] hover:opacity-90"
          >
            <IconShuffle size={16} />
            <span>สุ่มและทบทวนซ้ำ</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenDayPacks}
          className="tactile-press inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]"
        >
          <IconLayers size={16} />
          <span>ดูชุดรายวัน (Day Packs)</span>
        </button>

        {canUndo && (
          <button
            type="button"
            onClick={onUndoLast}
            className="tactile-press inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
          >
            <IconUndo size={15} />
            <span>Undo ใบสุดท้าย</span>
            <kbd className="rounded border border-[var(--border-strong)] px-1.5 py-0.5 font-mono text-xs leading-none">
              Z
            </kbd>
          </button>
        )}

        {onSelectNextLevel && (
          <button
            type="button"
            onClick={onSelectNextLevel}
            className="tactile-press inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2 text-sm font-medium text-[var(--accent-primary)] hover:opacity-90 sm:ml-auto"
          >
            <span>ไประดับถัดไป</span>
            <IconChevronRight size={16} />
          </button>
        )}
      </div>
    </section>
  );
}
