import { useState } from 'react';
import plan from '../data/plan.json';
import type { PlanData, ShiftKey } from '../types/plan';
import { SectionLabel } from '../components/SectionLabel';
import { MacroGrid } from '../components/MacroGrid';
import { AlertBox } from '../components/AlertBox';
import { MealCard } from '../components/MealCard';
import { FreeBlockCard } from '../components/FreeBlockCard';
import { parseStyle } from '../lib/parseStyle';

const data = plan as unknown as PlanData;

const SHIFT_TABS: { key: ShiftKey; icon: string; label: string; sub: string; activeClass: string }[] = [
  { key: 't', icon: '🌇', label: 'Tarde', sub: '15–23h', activeClass: 'border-pink bg-pink-bg text-pink' },
  { key: 'm', icon: '🌅', label: 'Mañana', sub: '07–15h', activeClass: 'border-amber bg-amber-bg text-amber' },
  { key: 'n', icon: '🌙', label: 'Noche', sub: '23–07h', activeClass: 'border-purple bg-purple-bg text-purple' },
  { key: 'l', icon: '⚡', label: 'Libre', sub: 'Sin turno', activeClass: 'border-green bg-green-bg text-green' },
];

export function Nutricion() {
  const [shift, setShift] = useState<ShiftKey>('t');
  const shiftPlan = data.shifts[shift];

  return (
    <div className="p-4">
      <SectionLabel>Macros objetivo</SectionLabel>
      <MacroGrid macros={data.macros} />

      <SectionLabel>Tu ciclo real de turnos</SectionLabel>
      <div className="bg-surface2 border border-border rounded-2xl p-3.5 px-4 mb-3">
        <div className="text-xs text-sub mb-2.5 font-medium">{data.cycleTitle}</div>
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
          {data.cyclePhases.map((p, i) => (
            <div
              key={i}
              className="flex-shrink-0 text-center px-2.5 py-2 rounded-lg text-[11px] font-semibold"
              style={parseStyle(p.style)}
            >
              <div>{p.label}</div>
              <div className="text-[10px] opacity-70 mt-0.5" dangerouslySetInnerHTML={{ __html: p.sub }} />
            </div>
          ))}
        </div>
      </div>

      <SectionLabel>Selecciona tu situación</SectionLabel>
      <div className="flex gap-1.5 mb-3.5 flex-wrap">
        {SHIFT_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setShift(tab.key)}
            className={`flex-1 min-w-[60px] py-2.5 px-1.5 rounded border text-[11px] font-mono font-semibold text-center transition-colors ${
              shift === tab.key ? tab.activeClass : 'border-border bg-surface2 text-sub'
            }`}
          >
            <span className="block text-base mb-0.5">{tab.icon}</span>
            {tab.label.toUpperCase()}
            <br />
            <span className="font-normal text-[10px]">{tab.sub}</span>
          </button>
        ))}
      </div>

      <div
        className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold px-3 py-1.5 rounded mb-3"
        style={parseStyle(shiftPlan.badgeStyle)}
      >
        {shiftPlan.badgeText}
      </div>

      <AlertBox variant={shiftPlan.alertClass}>{shiftPlan.alertText}</AlertBox>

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
