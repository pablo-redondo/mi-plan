export type SectionKey = 'nutricion' | 'gym' | 'info' | 'compra';

const ITEMS: { key: SectionKey; label: string; icon: React.ReactNode }[] = [
  {
    key: 'nutricion',
    label: 'Nutrición',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[22px] h-[22px] stroke-current fill-none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 2v7c0 1.1.9 2 2 2h4v13" />
        <path d="M9 2v18" />
        <path d="M13 2a5 5 0 0 1 5 5v7h-5V2z" />
      </svg>
    ),
  },
  {
    key: 'gym',
    label: 'Gym',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[22px] h-[22px] stroke-current fill-none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 4v16M18 4v16M3 8h4M17 8h4M3 16h4M17 16h4" />
      </svg>
    ),
  },
  {
    key: 'info',
    label: 'Info',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[22px] h-[22px] stroke-current fill-none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
        <circle cx="17.5" cy="17.5" r="3.5" />
      </svg>
    ),
  },
  {
    key: 'compra',
    label: 'Compra',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[22px] h-[22px] stroke-current fill-none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      </svg>
    ),
  },
];

export function BottomNav({ active, onChange }: { active: SectionKey; onChange: (key: SectionKey) => void }) {
  return (
    <nav
      className="shrink-0 bg-bg border-t border-border flex pt-2.5 z-50"
      style={{ paddingBottom: 'max(1.5rem, calc(0.5rem + env(safe-area-inset-bottom)))' }}
    >
      {ITEMS.map((item) => (
        <button
          key={item.key}
          onClick={() => onChange(item.key)}
          className={`flex-1 flex flex-col items-center gap-1 py-1 px-0.5 text-[10px] font-mono uppercase tracking-wider transition-colors ${
            active === item.key ? 'text-accent [&_svg]:drop-shadow-[0_0_6px_rgba(232,255,71,0.5)]' : 'text-sub2'
          }`}
        >
          {item.icon}
          {item.label}
        </button>
      ))}
    </nav>
  );
}
