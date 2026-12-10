export interface ProgressBarProps {
  value: number;
  label?: string;
  size?: 'hairline' | 'sm' | 'md';
  tone?: 'accent' | 'good' | 'hard' | 'again';
  className?: string;
}

const SIZE_CLASS_MAP: Record<NonNullable<ProgressBarProps['size']>, string> = {
  hairline: 'h-[3px]',
  sm: 'h-1.5',
  md: 'h-2',
};

const TONE_COLOR_MAP: Record<NonNullable<ProgressBarProps['tone']>, string> = {
  accent: 'var(--accent-primary)',
  good: 'var(--status-good-fg)',
  hard: 'var(--status-hard-fg)',
  again: 'var(--status-again-fg)',
};

function clampPercentage(raw: number): number {
  if (!Number.isFinite(raw)) {
    return 0;
  }
  return Math.min(100, Math.max(0, raw));
}

export function ProgressBar({
  value,
  label,
  size = 'sm',
  tone = 'accent',
  className = '',
}: ProgressBarProps) {
  const clamped = clampPercentage(value);
  const rounded = Math.round(clamped);

  return (
    <div
      role="progressbar"
      aria-valuenow={rounded}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={`w-full overflow-hidden rounded-full bg-[var(--border-hairline)] ${SIZE_CLASS_MAP[size]} ${className}`.trim()}
    >
      <div
        className="h-full rounded-full transition-[width] duration-200 ease-out motion-reduce:transition-none"
        style={{
          width: `${clamped}%`,
          backgroundColor: TONE_COLOR_MAP[tone],
        }}
      />
    </div>
  );
}
