import type { LoadPoint } from '../lib/training';
import { shortDate } from '../lib/text';

/** Top weight per session as a line that fills its box. Hover a session to read it. */
export function ProgressChart({ points }: { points: LoadPoint[] }) {
  if (points.length < 2) {
    return (
      <p className="grid flex-1 place-items-center px-6 text-center text-[15px] text-sub">
        Con dos sesiones de este ejercicio verás aquí cómo suben tus cargas.
      </p>
    );
  }

  const kgs = points.map((p) => p.kg);
  const min = Math.min(...kgs);
  const range = Math.max(...kgs) - min;
  const at = points.map((p, i) => ({
    ...p,
    x: (i / (points.length - 1)) * 100,
    y: range === 0 ? 50 : 92 - ((p.kg - min) / range) * 84,
  }));
  const line = at.map((p) => `${p.x},${p.y}`).join(' ');
  const gain = kgs[kgs.length - 1] - kgs[0];
  const summary = points.map((p) => `${shortDate(p.date)}, ${p.kg} kg`).join('; ');

  return (
    <figure className="flex min-h-0 flex-1 flex-col">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="text-[15px] font-bold">Progresión</span>
        <span className="text-[14px] text-sub">
          <strong className={`num text-[17px] ${gain > 0 ? 'text-green' : gain < 0 ? 'text-red' : 'text-text'}`}>
            {gain > 0 ? '+' : gain < 0 ? '−' : ''}
            {Math.abs(gain).toLocaleString('es-ES')} kg
          </strong>{' '}
          en {points.length} sesiones
        </span>
      </figcaption>

      {/* The side padding leaves room for the first and last labels. */}
      <div className="relative mx-7 mt-9 min-h-0 flex-1" role="img" aria-label={`Peso máximo por sesión: ${summary}`}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="reveal-right absolute inset-0 size-full overflow-visible">
          <defs>
            <linearGradient id="progress-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="[stop-color:var(--color-accent)]" stopOpacity="0.22" />
              <stop offset="1" className="[stop-color:var(--color-accent)]" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={`0,100 ${line} 100,100`} fill="url(#progress-fill)" />
          <line x1="0" y1="100" x2="100" y2="100" className="stroke-surface3" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          <polyline
            points={line}
            fill="none"
            className="stroke-accent"
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {at.map((p, i) => {
          const fixed = i === 0 || i === at.length - 1;
          return (
            <div
              key={p.date}
              className="group absolute inset-y-0 -translate-x-1/2"
              style={{ left: `${p.x}%`, width: `min(56px, ${100 / (at.length - 1)}%)` }}
            >
              <span className="absolute inset-y-0 left-1/2 w-px bg-sub2 opacity-0 transition-opacity group-hover:opacity-60" />
              <span
                className="absolute left-1/2 size-3 -translate-1/2 rounded-full bg-accent ring-3 ring-surface transition-transform group-hover:scale-130"
                style={{ top: `${p.y}%` }}
              />
              <span
                className={`num absolute left-1/2 -translate-x-1/2 -translate-y-[calc(100%+10px)] rounded-md bg-surface px-1 text-[16px] leading-tight whitespace-nowrap transition-opacity ${
                  fixed ? '' : 'opacity-0 group-hover:opacity-100'
                }`}
                style={{ top: `${p.y}%` }}
              >
                {p.kg.toLocaleString('es-ES')} kg
              </span>
              <span
                className={`absolute top-full left-1/2 -translate-x-1/2 pt-1.5 text-[13px] whitespace-nowrap text-sub transition-opacity ${
                  fixed ? '' : 'opacity-0 group-hover:opacity-100'
                }`}
              >
                {shortDate(p.date)}
              </span>
            </div>
          );
        })}
      </div>
      <div className="h-6 shrink-0" />
    </figure>
  );
}
