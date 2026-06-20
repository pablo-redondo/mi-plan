import type { Macro } from '../types/plan';

export function MacroGrid({ macros }: { macros: Macro[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 mb-3">
      {macros.map((m) => (
        <div
          key={m.label}
          className={`rounded-md p-3 px-3.5 border-l-[3px] border-y border-r ${
            m.accent ? 'border-l-accent border-y-border border-r-border bg-accent-dim2' : 'border-border bg-surface2'
          }`}
        >
          <div className="text-[10px] text-sub mb-1 uppercase tracking-[0.1em] font-mono">{m.label}</div>
          <div
            className={`font-mono tabular-nums text-2xl font-bold tracking-tight ${m.accent ? 'text-accent' : 'text-text'}`}
          >
            {m.val}
          </div>
          <div className="text-[11px] text-sub mt-0.5">{m.unit}</div>
        </div>
      ))}
    </div>
  );
}
