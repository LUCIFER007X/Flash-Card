import { useMemo } from 'react';
import { IconUndo } from '@/components/Icons';
import { previewRatings } from '@/domain/srs';
import type { CardSrsState, RatingValue } from '@/domain/types';

export interface RatingBarProps {
  cardSrs: CardSrsState;
  canUndo: boolean;
  disabled?: boolean;
  recommendedRating?: RatingValue | null;
  onRate: (rating: RatingValue) => void;
  onUndo: () => void;
}

interface RatingButtonConfig {
  rating: RatingValue;
  label: string;
  thaiHint: string;
  fgVar: string;
  bgVar: string;
  borderVar: string;
}

const RATING_CONFIGS: readonly RatingButtonConfig[] = [
  {
    rating: 1,
    label: 'Again',
    thaiHint: 'ลืม',
    fgVar: 'var(--status-again-fg)',
    bgVar: 'var(--status-again-bg)',
    borderVar: 'var(--status-again-border)',
  },
  {
    rating: 2,
    label: 'Hard',
    thaiHint: 'ยาก',
    fgVar: 'var(--status-hard-fg)',
    bgVar: 'var(--status-hard-bg)',
    borderVar: 'var(--status-hard-border)',
  },
  {
    rating: 3,
    label: 'Good',
    thaiHint: 'จำได้',
    fgVar: 'var(--status-good-fg)',
    bgVar: 'var(--status-good-bg)',
    borderVar: 'var(--status-good-border)',
  },
  {
    rating: 4,
    label: 'Easy',
    thaiHint: 'ง่ายมาก',
    fgVar: 'var(--status-easy-fg)',
    bgVar: 'var(--status-easy-bg)',
    borderVar: 'var(--status-easy-border)',
  },
];

export function RatingBar({
  cardSrs,
  canUndo,
  disabled = false,
  recommendedRating = null,
  onRate,
  onUndo,
}: RatingBarProps) {
  const previews = useMemo(() => previewRatings(cardSrs), [cardSrs]);

  return (
    <div className="space-y-3" role="group" aria-label="ประเมินความจำ FSRS">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {RATING_CONFIGS.map((cfg) => {
          const preview = previews[cfg.rating];
          const isRecommended = recommendedRating === cfg.rating;

          return (
            <button
              key={cfg.rating}
              type="button"
              disabled={disabled}
              onClick={() => onRate(cfg.rating)}
              style={{
                color: cfg.fgVar,
                backgroundColor: cfg.bgVar,
                borderColor: cfg.borderVar,
              }}
              className={`tactile-press flex min-h-[60px] flex-col items-start justify-between gap-1.5 rounded-[var(--radius-md)] border px-3.5 py-2.5 text-left transition-opacity disabled:cursor-not-allowed disabled:opacity-50 ${
                isRecommended ? 'ring-2 ring-[var(--accent-primary)] ring-offset-1 ring-offset-[var(--bg-canvas)]' : ''
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-sm font-semibold leading-none">
                  {cfg.label}
                </span>
                <kbd className="inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-current/30 px-1 font-mono text-xs leading-none tabular-nums">
                  {cfg.rating}
                </kbd>
              </div>
              <div className="flex w-full items-center justify-between gap-2 text-xs">
                <span className="opacity-85">{cfg.thaiHint}</span>
                <span className="font-mono font-medium tabular-nums">
                  {preview.intervalLabel}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {canUndo && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={disabled}
            onClick={onUndo}
            className="tactile-press inline-flex min-h-[34px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <IconUndo size={14} />
            <span>ย้อนกลับใบก่อนหน้า</span>
            <kbd className="rounded border border-[var(--border-strong)] px-1.5 py-0.5 font-mono text-xs leading-none">
              Z
            </kbd>
          </button>
        </div>
      )}
    </div>
  );
}
