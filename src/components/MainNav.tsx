import { Icon, type IconName } from './Icon';

export type SectionKey = 'nutricion' | 'gym' | 'info' | 'compra';

const ITEMS: { key: SectionKey; label: string; icon: IconName }[] = [
  { key: 'nutricion', label: 'Nutrición', icon: 'utensils' },
  { key: 'gym', label: 'Gym', icon: 'dumbbell' },
  { key: 'info', label: 'Info', icon: 'capsule' },
  { key: 'compra', label: 'Compra', icon: 'basket' },
];

/** Floating pill at the bottom on phones and tablets, plain list inside the side rail on desktop. */
export function MainNav({ active, onChange }: { active: SectionKey; onChange: (key: SectionKey) => void }) {
  const index = ITEMS.findIndex((i) => i.key === active);
  return (
    <nav
      aria-label="Secciones"
      className="relative mx-auto grid w-full max-w-[420px] grid-cols-4 rounded-[26px] bg-surface2/95 p-1.5 shadow-[0_12px_32px_rgb(0_0_0/0.55)] ring-1 ring-white/8 rail:mx-0 rail:grid-cols-1 rail:gap-1 rail:rounded-none rail:bg-transparent rail:p-0 rail:shadow-none rail:ring-0"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-1.5 left-1.5 w-[calc((100%-12px)/4)] rounded-[20px] bg-accent transition-transform duration-500 ease-out-expo motion-reduce:transition-none rail:hidden"
        style={{ transform: `translateX(${index * 100}%)` }}
      />
      {ITEMS.map((item) => (
        <button
          key={item.key}
          type="button"
          aria-current={active === item.key ? 'page' : undefined}
          onClick={() => onChange(item.key)}
          className={`relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-[20px] text-[12px] font-semibold transition-colors duration-200 wide:min-h-12 wide:flex-row wide:justify-start wide:gap-3.5 wide:rounded-2xl wide:px-4 wide:text-[16px] ${
            active === item.key ? 'text-ink rail:bg-accent' : 'text-sub hover:text-text rail:hover:bg-surface'
          }`}
        >
          <Icon name={item.icon} className="size-[22px]" />
          {item.label}
        </button>
      ))}
    </nav>
  );
}
