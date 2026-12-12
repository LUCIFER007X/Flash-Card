export interface AudioEqualizerProps {
  size?: 'sm' | 'md';
  className?: string;
}

const CONTAINER_SIZE: Record<NonNullable<AudioEqualizerProps['size']>, string> = {
  sm: 'h-3 gap-[2px]',
  md: 'h-3.5 gap-[2px]',
};

const BAR_SIZE: Record<NonNullable<AudioEqualizerProps['size']>, string> = {
  sm: 'h-3 w-[2px]',
  md: 'h-3.5 w-[2.5px]',
};

export function AudioEqualizer({
  size = 'md',
  className = '',
}: AudioEqualizerProps) {
  return (
    <span
      className={`inline-flex items-end ${CONTAINER_SIZE[size]} ${className}`.trim()}
      aria-hidden="true"
    >
      <span className={`eq-bar ${BAR_SIZE[size]} rounded-full bg-current`} />
      <span className={`eq-bar ${BAR_SIZE[size]} rounded-full bg-current`} />
      <span className={`eq-bar ${BAR_SIZE[size]} rounded-full bg-current`} />
    </span>
  );
}
