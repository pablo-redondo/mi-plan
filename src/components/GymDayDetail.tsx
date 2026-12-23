import type { Exercise, GymDay } from '../types/plan';

/** A day's exercises as rows that share out the height available. */
export function GymDayDetail({ day }: { day: GymDay }) {
  return (
    <div className="@container flex min-h-0 flex-1 flex-col">
      <dl className="flex shrink-0 flex-wrap gap-x-6 gap-y-1 border-b border-surface3 pb-3 text-[14px]">
        <Rest label="compuestos" value={day.restCompound} filled />
        <Rest label="aislamientos" value={day.restIsolation} />
      </dl>
      <ol className="flex flex-1 flex-col">
        {day.exercises.map((ex, i) => (
          <ExerciseRow key={i} ex={ex} />
        ))}
      </ol>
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
    <div className="flex items-center gap-2">
      <TypeMark filled={filled} />
      <dt className="text-sub">Descanso en {label}</dt>
      <dd className="num text-[17px]">{value}</dd>
    </div>
  );
}

function ExerciseRow({ ex }: { ex: Exercise }) {
  // "5–7 reps" → big "5–7", small "reps". "40–60s" → "40–60" / "s".
  const [, amount = ex.reps, unit = ''] = ex.reps.match(/^([\d–-]+)\s*(.*)$/) ?? [];

  return (
    <li className="flex flex-1 items-center gap-4 border-b border-surface3 py-2 last:border-b-0">
      <TypeMark filled={ex.type === 'compound'} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 text-[16px] leading-snug font-bold">
          {ex.name}
          <span className="sr-only">{ex.type === 'compound' ? 'compuesto' : 'aislamiento'}</span>
          {ex.clave && (
            <span className="rounded-full bg-accent-dim px-2 py-px text-[13px] font-bold text-accent">Clave</span>
          )}
        </div>
        {ex.note && <p className="text-[14px] leading-snug text-sub">{ex.note}</p>}
      </div>
      <div className="shrink-0 text-right">
        <div className="num text-[22px] leading-tight whitespace-nowrap">
          {parseInt(ex.sets, 10)}
          <span className="px-1 text-sub2">×</span>
          {amount}
        </div>
        <div className="text-[13px] leading-tight text-sub">{unit === 's' ? 'segundos' : unit}</div>
      </div>
    </li>
  );
}
