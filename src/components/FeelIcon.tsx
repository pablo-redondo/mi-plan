import type { Feel } from '../types/diary';

const LEVEL: Record<Feel, number> = { easy: 1, good: 2, hard: 3 };

/** How hard a set felt, as one, two or three rising bars. */
export function FeelIcon({ feel, className = 'size-[18px]' }: { feel: Feel; className?: string }) {
  return (
    <svg viewBox="0 0 18 18" className={`shrink-0 fill-current ${className}`} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={1 + i * 6}
          y={11 - i * 5}
          width="4"
          height={6 + i * 5}
          rx="1.5"
          opacity={i < LEVEL[feel] ? 1 : 0.25}
        />
      ))}
    </svg>
  );
}
