import type { Macro } from '../types/plan';

export function MacroGrid({ macros }: { macros: Macro[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 mb-3">
      {macros.map((m) => (
        <div
          key={m.label}
          className={`rounded-[10px] p-3 px-3.5 border ${
            m.accent ? 'border-accent/20 bg-accent-dim2' : 'border-border bg-surface2'
          }`}
        >
          <div className="text-[11px] text-sub mb-1">{m.label}</div>
          <div className={`text-2xl font-bold tracking-tight ${m.accent ? 'text-accent' : 'text-text'}`}>
            {m.val}
          </div>
          <div className="text-[11px] text-sub mt-0.5">{m.unit}</div>
        </div>
      ))}
    </div>
  );
}
