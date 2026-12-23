const PLATES = [
  { x: 118, w: 30, h: 210 },
  { x: 151, w: 30, h: 210 },
  { x: 184, w: 22, h: 158 },
  { x: 209, w: 16, h: 108 },
];

/** One loaded end of a barbell, drawn in the panel's ink and cropped by the panel's edge. */
export function Barbell({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 330 230" className={`overflow-visible ${className}`} aria-hidden="true">
      <g fill="currentColor">
        <rect x="-220" y="108" width="330" height="14" />
        <rect x="100" y="98" width="16" height="34" rx="4" />
        <rect x="225" y="104" width="86" height="22" rx="5" />
        <rect x="229" y="88" width="20" height="54" rx="6" />
        {PLATES.map((p) => (
          <rect key={p.x} x={p.x} y={115 - p.h / 2} width={p.w} height={p.h} rx="8" />
        ))}
      </g>
      {/* Light edge on the left face of each plate and along the top of the bar. */}
      <g className="fill-panel" opacity="0.32">
        {PLATES.map((p) => (
          <rect key={p.x} x={p.x + 5} y={115 - p.h / 2 + 10} width="4" height={p.h - 20} rx="2" />
        ))}
        <rect x="-220" y="111" width="318" height="2.5" />
        <rect x="253" y="108" width="52" height="3" rx="1.5" />
        <rect x="234" y="94" width="3" height="42" rx="1.5" />
      </g>
    </svg>
  );
}
