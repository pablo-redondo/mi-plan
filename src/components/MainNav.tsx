import { Icon, type IconName } from './Icon';

export type SectionKey = 'nutricion' | 'gym' | 'info' | 'compra';

const ITEMS: { key: SectionKey; label: string; icon: IconName }[] = [
  { key: 'nutricion', label: 'Nutrición', icon: 'utensils' },
  { key: 'gym', label: 'Gym', icon: 'dumbbell' },
  { key: 'info', label: 'Info', icon: 'capsule' },
  { key: 'compra', label: 'Compra', icon: 'basket' },
];

/** Pill at the bottom on phones and tablets, plain list inside the side rail otherwise. */
export function MainNav({ active, onChange }: { active: SectionKey; onChange: (key: SectionKey) => void }) {
  const index = ITEMS.findIndex((i) => i.key === active);
  return (
    <nav
      aria-label="Secciones"
      className="relative mx-auto grid w-full max-w-[420px] grid-cols-4 rounded-[24px] bg-surface2 p-1 rail:mx-0 rail:grid-cols-1 rail:gap-1 rail:rounded-none rail:bg-transparent rail:p-0"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 w-[calc((100%-8px)/4)] rounded-[20px] bg-accent transition-transform duration-500 ease-out-expo motion-reduce:transition-none rail:hidden"
        style={{ transform: `translateX(${index * 100}%)` }}
      />
      {ITEMS.map((item) => (
        <button
          key={item.key}
          type="button"
          aria-current={active === item.key ? 'page' : undefined}
          onClick={() => onChange(item.key)}
          className={`relative flex min-h-[52px] short:min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-[20px] text-[12px] font-semibold transition-colors duration-200 wide:min-h-12 wide:flex-row wide:justify-start wide:gap-3.5 wide:rounded-2xl wide:px-4 wide:text-[16px] ${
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
