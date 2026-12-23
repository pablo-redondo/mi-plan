import { SHIFTS } from '../lib/shifts';
import type { ShiftKey } from '../types/plan';
import { Icon } from './Icon';

/** Shift picker. Lives inside a hero panel, so it's drawn in the panel's two inks. */
export function ShiftTabs({ value, onChange }: { value: ShiftKey | null; onChange: (key: ShiftKey) => void }) {
  return (
    <div className="grid grid-cols-4 gap-1 rounded-2xl bg-onpanel/10 p-1" role="group" aria-label="Turno">
      {SHIFTS.map((s) => (
        <button
          key={s.key}
          type="button"
          aria-pressed={value === s.key}
          onClick={() => onChange(s.key)}
          className={`flex min-h-14 short:min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[13px] font-semibold transition-colors duration-200 ${
            value === s.key ? 'bg-onpanel text-panel' : 'text-onpanel hover:bg-onpanel/10'
          }`}
        >
          <Icon name={s.icon} className="size-5 short:hidden" />
          {s.label}
        </button>
      ))}
    </div>
  );
}
