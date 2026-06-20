import { useState } from 'react';
import plan from '../data/plan.json';
import type { PlanData, ShiftKey } from '../types/plan';
import { SectionLabel } from '../components/SectionLabel';
import { MacroGrid } from '../components/MacroGrid';
import { AlertBox } from '../components/AlertBox';
import { MealCard } from '../components/MealCard';
import { FreeBlockCard } from '../components/FreeBlockCard';

const data = plan as unknown as PlanData;

const SHIFT_TABS: { key: ShiftKey; icon: string; label: string; sub: string }[] = [
  { key: 't', icon: '🌇', label: 'Tarde', sub: '15–23h' },
  { key: 'm', icon: '🌅', label: 'Mañana', sub: '07–15h' },
  { key: 'n', icon: '🌙', label: 'Noche', sub: '23–07h' },
  { key: 'l', icon: '⚡', label: 'Libre', sub: 'Sin turno' },
];

export function Nutricion() {
  const [shift, setShift] = useState<ShiftKey>('t');
  const shiftPlan = data.shifts[shift];

  return (
    <div className="p-4">
      <SectionLabel>Macros objetivo</SectionLabel>
      <MacroGrid macros={data.macros} />

      <SectionLabel>Selecciona tu situación</SectionLabel>
      <div className="flex gap-1.5 mb-3.5 flex-wrap">
        {SHIFT_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setShift(tab.key)}
            className={`flex-1 min-w-[60px] py-2.5 px-1.5 rounded border text-[11px] font-mono font-semibold text-center transition-colors ${
              shift === tab.key ? 'border-accent bg-accent-dim text-accent' : 'border-border bg-surface2 text-sub'
            }`}
          >
            <span className="block text-base mb-0.5 grayscale">{tab.icon}</span>
            {tab.label.toUpperCase()}
            <br />
            <span className="font-normal text-[10px]">{tab.sub}</span>
          </button>
        ))}
      </div>

      <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold px-3 py-1.5 rounded mb-3 bg-surface2 border border-border text-text">
        {shiftPlan.badgeText}
      </div>

      <AlertBox>{shiftPlan.alertText}</AlertBox>

      {shiftPlan.freeBlocks.length > 0 && (
        <>
          <div className="stagger-in" key={`free-${shift}`}>
            {shiftPlan.freeBlocks.map((block, i) => (
              <FreeBlockCard key={i} block={block} />
            ))}
          </div>
          <SectionLabel>Plan de comidas en días libres</SectionLabel>
        </>
      )}

      <div className="stagger-in" key={shift}>
        {shiftPlan.meals.map((meal, i) => (
          <MealCard key={meal.id} meal={meal} index={i} />
        ))}
      </div>
    </div>
  );
}
