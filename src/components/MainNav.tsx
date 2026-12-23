import { Icon, type IconName } from './Icon';

export type SectionKey = 'nutricion' | 'gym' | 'info' | 'compra';

const ITEMS: { key: SectionKey; label: string; icon: IconName }[] = [
  { key: 'nutricion', label: 'Nutrición', icon: 'utensils' },
  { key: 'gym', label: 'Gym', icon: 'dumbbell' },
  { key: 'info', label: 'Info', icon: 'capsule' },
  { key: 'compra', label: 'Compra', icon: 'basket' },
];

/** Pill at the bottom of the screen; on landscape phones, a list down the side. */
export function MainNav({ active, onChange }: { active: SectionKey; onChange: (key: SectionKey) => void }) {
  const index = ITEMS.findIndex((i) => i.key === active);
  return (
    <nav
      aria-label="Secciones"
      className="relative mx-auto grid w-full max-w-[420px] grid-cols-4 desk:w-[clamp(440px,38vw,540px)] desk:max-w-none rounded-[24px] bg-surface2 p-1 land:mx-0 land:grid-cols-1 land:gap-1 land:rounded-none land:bg-transparent land:p-0"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 w-[calc((100%-8px)/4)] rounded-[20px] bg-accent transition-transform duration-500 ease-out-expo motion-reduce:transition-none land:hidden"
        style={{ transform: `translateX(${index * 100}%)` }}
      />
      {ITEMS.map((item) => (
        <button
          key={item.key}
          type="button"
          aria-current={active === item.key ? 'page' : undefined}
          onClick={() => onChange(item.key)}
          className={`relative flex min-h-[52px] short:min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-[20px] text-[12px] font-semibold transition-colors duration-200 desk:min-h-11 desk:flex-row desk:gap-2.5 desk:text-[15px] ${
            active === item.key ? 'text-ink land:bg-accent' : 'text-sub hover:text-text land:hover:bg-surface'
          }`}
        >
          <Icon name={item.icon} className="size-[22px]" />
          {item.label}
        </button>
      ))}
    </nav>
  );
}
