import type { Exercise, GymDay } from '../types/plan';
import { Collapse } from './Collapse';
import { Icon } from './Icon';

export function GymDayCard({
  day,
  isNext,
  open,
  onToggle,
}: {
  day: GymDay;
  isNext: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className={`@container mb-3 overflow-hidden rounded-card transition-colors ${open ? 'bg-surface2' : 'bg-surface hover:bg-surface2'}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full items-center gap-4 rounded-card px-4 py-5 text-left -outline-offset-2 @lg:px-6"
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className={`display text-[38px] leading-[0.9] @lg:text-[48px] ${isNext ? 'text-accent' : ''}`}>
              {day.badge}
            </span>
            {isNext && (
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-[13px] font-bold text-ink">Te toca</span>
            )}
          </span>
          <span className="mt-2 block text-[16px] font-semibold">{day.title}</span>
          <span className="mt-0.5 block text-[14px] text-sub">
            {day.exercises.length} ejercicios · {day.duration}
          </span>
        </span>
        <Icon
          name="chevron"
          className={`size-6 text-sub transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <Collapse open={open}>
        <div className="px-4 pb-3 @lg:px-6">
          <dl className="grid grid-cols-2 gap-3 border-y border-surface3 py-3.5">
            <Rest label="Descanso en compuestos" value={day.restCompound} filled />
            <Rest label="Descanso en aislamientos" value={day.restIsolation} />
          </dl>
          <ol>
            {day.exercises.map((ex, i) => (
              <ExerciseRow key={i} ex={ex} />
            ))}
          </ol>
        </div>
      </Collapse>
    </div>
  );
}

function TypeMark({ filled }: { filled: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block size-2.5 shrink-0 rounded-[3px] ${filled ? 'bg-accent' : 'border-2 border-sub'}`}
    />
  );
}

function Rest({ label, value, filled = false }: { label: string; value: string; filled?: boolean }) {
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="flex items-baseline gap-1.5 text-[13px] leading-snug text-sub">
        <TypeMark filled={filled} />
        {label}
      </dt>
      <dd className="num text-[26px] leading-tight">{value}</dd>
    </div>
  );
}

function ExerciseRow({ ex }: { ex: Exercise }) {
  // "5–7 reps" → big "5–7", small "reps". "40–60s" → "40–60" / "s".
  const [, amount = ex.reps, unit = ''] = ex.reps.match(/^([\d–-]+)\s*(.*)$/) ?? [];
  const compound = ex.type === 'compound';

  return (
    <li className="flex items-start gap-4 border-b border-surface3 py-4 last:border-b-0">
      <div className="min-w-0 flex-1">
        <div className="text-[16px] leading-snug font-bold">{ex.name}</div>
        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-sub">
          <span className="flex items-center gap-1.5">
            <TypeMark filled={compound} />
            {compound ? 'Compuesto' : 'Aislamiento'}
          </span>
          {ex.clave && <span className="rounded-full bg-accent-dim px-2 py-px font-bold text-accent">Clave</span>}
        </div>
        {ex.note && <p className="mt-1.5 text-[14px] leading-relaxed text-sub">{ex.note}</p>}
      </div>
      <div className="shrink-0 text-right">
        <div className="num text-[24px] leading-tight whitespace-nowrap">
          {parseInt(ex.sets, 10)}
          <span className="px-1 text-sub2">×</span>
          {amount}
        </div>
        <div className="text-[13px] text-sub">{unit === 's' ? 'segundos' : unit}</div>
      </div>
    </li>
  );
}
