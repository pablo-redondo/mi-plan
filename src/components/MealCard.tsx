import { useState } from 'react';
import type { Meal } from '../types/plan';
import { parseStyle } from '../lib/parseStyle';

export function MealCard({ meal, index }: { meal: Meal; index: number }) {
  const [open, setOpen] = useState(false);
  const [variantIdx, setVariantIdx] = useState(0);
  const variant = meal.variants[variantIdx];
  const tabColor = parseStyle(meal.numStyle).color;

  return (
    <div
      className="bg-surface border-y border-r border-border rounded-md mb-2 overflow-hidden"
      style={{ borderLeft: `3px solid ${tabColor}` }}
    >
      <button
        type="button"
        aria-expanded={open}
        className="w-full flex items-center gap-3 px-[15px] py-[13px] text-left cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-accent"
        onClick={() => setOpen((o) => !o)}
      >
        <div
          className="w-7 h-7 rounded flex items-center justify-center text-xs font-mono font-bold flex-shrink-0"
          style={parseStyle(meal.numStyle)}
        >
          {index + 1}
        </div>
        <div className="flex-1">
          <div className="text-[11px] text-sub mb-0.5 font-mono">{meal.time}</div>
          <div className="text-[13px] font-semibold text-text">{meal.name}</div>
        </div>
        <span className={`text-sub2 text-xs transition-transform ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>

      {open && (
        <div className="px-[15px] pb-3.5">
          <div className="flex gap-1.5 mb-3">
            {meal.variants.map((_, i) => (
              <button
                key={i}
                onClick={() => setVariantIdx(i)}
                className={`flex-1 py-[7px] px-1 rounded border text-[11px] font-mono font-semibold text-center transition-colors ${
                  i === variantIdx
                    ? 'bg-accent-dim text-accent border-accent/25'
                    : 'bg-surface2 text-sub border-border'
                }`}
              >
                Op. {i + 1}
              </button>
            ))}
          </div>

          <div className="text-sm font-semibold mb-1.5 text-text">{variant.title}</div>
          <div className="text-[13px] text-sub leading-relaxed mb-2.5">{variant.desc}</div>
          <div className="flex gap-1.5 flex-wrap">
            <MacroChip value={variant.macros.prot} label="prot" />
            <MacroChip value={variant.macros.carbs} label="carbos" />
            <MacroChip value={variant.macros.fat} label="grasa" />
            <MacroChip value={variant.macros.kcal} label="kcal" />
          </div>
          {variant.supl && (
            <div className="mt-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] mt-0.5 px-2.5 py-1 rounded-full bg-green-bg text-green font-medium border border-green/20">
                {variant.supl}
              </span>
            </div>
          )}

          {variant.steps && variant.steps.length > 0 && (
            <div className="mt-3 bg-surface2 border-l-2 border-y border-r border-accent/40 border-y-border border-r-border rounded p-3">
              <div className="text-[11px] font-mono font-semibold text-sub uppercase tracking-[0.1em] mb-2.5 flex items-center gap-1.5">
                🍳 Cómo prepararlo
              </div>
              <ol className="flex flex-col gap-2">
                {variant.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-accent-dim text-accent text-[11px] font-mono font-bold flex items-center justify-center flex-shrink-0 mt-px">
                      {i + 1}
                    </span>
                    <span className="text-[13px] text-sub leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {variant.tip && (
            <div className="text-xs text-sub mt-2.5 px-2.5 py-2 bg-surface2 rounded-lg leading-relaxed border-l-2 border-accent">
              {variant.tip}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MacroChip({ value, label }: { value: string; label: string }) {
  return (
    <div className="bg-surface2 rounded px-2.5 py-1 text-xs font-mono font-semibold text-text border border-border tabular-nums">
      {value} <span className="text-sub font-normal text-[11px]">{label}</span>
    </div>
  );
}
