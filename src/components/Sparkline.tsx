const W = 84;
const H = 32;
const PAD = 5;

/** Top weight over the last sessions of one exercise. Needs at least two to say anything. */
export function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  const points = values.map((v, i) => ({
    x: PAD + (i / (values.length - 1)) * (W - PAD * 2),
    y: range === 0 ? H / 2 : H - PAD - ((v - min) / range) * (H - PAD * 2),
  }));
  const last = points[points.length - 1];
  const label = `Últimas ${values.length} sesiones: ${values.map((v) => `${v}kg`).join(', ')}`;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="shrink-0">
      <title>{label}</title>
      <polyline
        points={points.map((p) => `${p.x},${p.y}`).join(' ')}
        fill="none"
        className="stroke-sub"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last.x} cy={last.y} r={4} className="fill-accent" />
    </svg>
  );
}
