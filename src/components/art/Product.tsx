type Shape = 'tub' | 'bigTub' | 'bag' | 'jar' | 'bottle';

// Keyed by the emoji plan.json gives each supplement.
const PRODUCTS: Record<string, { shape: Shape; label: string }> = {
  '💚': { shape: 'tub', label: 'CREA' },
  '🌾': { shape: 'bag', label: 'AVENA' },
  '🥛': { shape: 'bigTub', label: 'WHEY' },
  '🥜': { shape: 'jar', label: 'CACAH.' },
  '🟡': { shape: 'bottle', label: 'D3 K2' },
};

// All shapes stand on y=150 of a 100×150 box. `label` is the printed sticker.
const SHAPES: Record<Shape, { body: string; lid: string; label: { x: number; y: number; w: number; h: number } }> = {
  tub: {
    lid: 'M16 58h68a4 4 0 0 1 4 4v10H12V62a4 4 0 0 1 4-4Z',
    body: 'M15 75h70v67a8 8 0 0 1-8 8H23a8 8 0 0 1-8-8V75Z',
    label: { x: 15, y: 92, w: 70, h: 36 },
  },
  bigTub: {
    lid: 'M12 12h76a4 4 0 0 1 4 4v14H8V16a4 4 0 0 1 4-4Z',
    body: 'M11 33h78v108a9 9 0 0 1-9 9H20a9 9 0 0 1-9-9V33Z',
    label: { x: 11, y: 62, w: 78, h: 48 },
  },
  bag: {
    lid: 'M14 24h72v12H14z',
    body: 'M14 39h72c-1 14 0 24 3 38 3 16 4 40 2 66a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7c-2-26-1-50 2-66 3-14 4-24 3-38Z',
    label: { x: 9, y: 78, w: 82, h: 40 },
  },
  jar: {
    lid: 'M22 66h56a3 3 0 0 1 3 3v12H19V69a3 3 0 0 1 3-3Z',
    body: 'M24 84h52c8 3 12 8 12 16v36a14 14 0 0 1-14 14H26a14 14 0 0 1-14-14v-36c0-8 4-13 12-16Z',
    label: { x: 12, y: 102, w: 76, h: 30 },
  },
  bottle: {
    lid: 'M32 60h36a3 3 0 0 1 3 3v15H29V63a3 3 0 0 1 3-3Z',
    body: 'M34 81h32c10 3 14 9 14 18v41a10 10 0 0 1-10 10H30a10 10 0 0 1-10-10V99c0-9 4-15 14-18Z',
    label: { x: 20, y: 104, w: 60, h: 30 },
  },
};

export function Product({ emoji, className = '' }: { emoji: string; className?: string }) {
  const { shape, label } = PRODUCTS[emoji] ?? { shape: 'tub', label: '' };
  const s = SHAPES[shape];
  return (
    <svg viewBox="0 0 100 150" className={className} aria-hidden="true">
      <path d={s.lid} fill="currentColor" />
      <path d={s.body} fill="currentColor" />
      <rect x={s.label.x} y={s.label.y} width={s.label.w} height={s.label.h} className="fill-panel" />
      <text
        x="50"
        y={s.label.y + s.label.h / 2 + 6.5}
        textAnchor="middle"
        fill="currentColor"
        className="text-[18px] font-extrabold [font-stretch:80%]"
      >
        {label}
      </text>
      <rect x={s.label.x + 7} y={s.label.y + s.label.h + 6} width="4" height={150 - s.label.y - s.label.h - 14} rx="2" className="fill-panel" opacity="0.4" />
      <rect x={s.label.x + 9} y={s.label.y - 13} width="4" height="8" rx="2" className="fill-panel" opacity="0.4" />
    </svg>
  );
}
