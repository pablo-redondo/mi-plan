import { useState } from 'react';
import plan from '../data/plan.json';
import type { PlanData } from '../types/plan';
import { SectionLabel } from '../components/SectionLabel';
import { AlertBox } from '../components/AlertBox';
import { GymDayAccordion } from '../components/GymDayAccordion';
import { SessionLogger } from '../components/SessionLogger';

const data = plan as unknown as PlanData;

type View = 'rutina' | 'diario';

export function Gym() {
  const [view, setView] = useState<View>('rutina');

  return (
    <div className="p-4">
      <div className="flex gap-1.5 mb-3.5 bg-surface2 rounded-xl p-1">
        <button
          onClick={() => setView('rutina')}
          className={`flex-1 py-2 px-2 rounded-lg text-[13px] font-semibold transition-colors ${
            view === 'rutina' ? 'bg-surface text-accent shadow' : 'text-sub'
          }`}
        >
          📋 Rutina
        </button>
        <button
          onClick={() => setView('diario')}
          className={`flex-1 py-2 px-2 rounded-lg text-[13px] font-semibold transition-colors ${
            view === 'diario' ? 'bg-surface text-accent shadow' : 'text-sub'
          }`}
        >
          📝 Diario
        </button>
      </div>

      {view === 'rutina' ? (
        <>
          <AlertBox variant="alert-accent">{data.gym.intro}</AlertBox>

          <SectionLabel>Cuándo entrenar según el turno</SectionLabel>
          <div className="bg-surface border border-border rounded-2xl p-3.5 px-4 mb-2.5">
            {data.gym.schedule.map((row, i) => (
              <div
                key={i}
                className="flex items-center justify-between py-2 border-b border-border last:border-b-0 text-[13px]"
              >
                <span className="text-sub">{row.key}</span>
                <span className="font-semibold" style={{ color: extractColor(row.valStyle) }}>
                  {row.val}
                </span>
              </div>
            ))}
          </div>

          <GymDayAccordion day={data.gym.days.gA} />
          <GymDayAccordion day={data.gym.days.gB} />
          <GymDayAccordion day={data.gym.days.gC} />

          <SectionLabel>Progresión por fases</SectionLabel>
          <div className="bg-surface border border-border rounded-2xl p-3.5 px-4 mb-2.5">
            {data.gym.phases.map((p, i) => (
              <div
                key={i}
                className="grid grid-cols-[70px_1fr] gap-3 py-2.5 border-b border-border last:border-b-0 text-[13px]"
              >
                <div className="text-[11px] font-semibold text-accent pt-0.5">{p.tag}</div>
                <div>
                  <div className="text-[13px] font-semibold text-text mb-0.5">{p.title}</div>
                  <div className="text-sub leading-relaxed">{p.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <SessionLogger />
      )}
    </div>
  );
}

function extractColor(style: string): string | undefined {
  const match = style.match(/color:\s*(var\([^)]+\)|[^;]+)/);
  return match ? match[1].trim() : undefined;
}
