import { splitReps } from '../lib/training';
import type { GymDay } from '../types/plan';

/** Desktop: a whole training day in one column, so the three can sit side by side. Opens the full detail. */
export function DayColumn({ day, isNext, onOpen }: { day: GymDay; isNext: boolean; onOpen: () => void }) {
  return (
    <section
      aria-label={day.badge}
      className={`relative flex min-h-0 min-w-0 flex-col rounded-card bg-surface px-4 py-3.5 transition-colors hover:bg-surface2 roomy:px-5 roomy:py-4 ${
        isNext ? 'ring-2 ring-accent ring-inset' : ''
      }`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className={`display text-[26px] leading-none roomy:text-[34px] ${isNext ? 'text-accent' : ''}`}>
          {/* The button covers the whole column. */}
          <button
            type="button"
            onClick={onOpen}
            aria-label={`Ver ${day.badge} en detalle`}
            className="after:absolute after:inset-0 after:rounded-card"
          >
            {day.badge}
          </button>
        </h2>
        <span className="num text-[15px] whitespace-nowrap">{day.duration}</span>
      </div>
      <p className="mt-1.5 text-[14px] leading-tight text-sub">{day.title}</p>
      <ol className="mt-2 flex min-h-0 flex-1 flex-col">
        {day.exercises.map((ex) => {
          const { amount } = splitReps(ex.reps);
          return (
            <li
              key={ex.name}
              className="flex flex-1 items-center justify-between gap-3 border-t border-surface3 py-1"
            >
              <div className="min-w-0">
                <p className="text-[14px] leading-tight font-bold roomy:text-[16px]">
                  {ex.name}
                  {ex.clave && (
                    <span className="ml-1.5 inline-block rounded-full bg-accent-dim px-1.5 text-[12px] leading-snug text-accent">
                      Clave
                    </span>
                  )}
                </p>
                {ex.note && <p className="mt-1 hidden text-[14px] leading-snug text-sub roomy:block">{ex.note}</p>}
              </div>
              <span className="num shrink-0 text-[18px] whitespace-nowrap roomy:text-[22px]">
                {parseInt(ex.sets, 10)}
                <span className="px-0.5 text-sub2">×</span>
                {amount}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
