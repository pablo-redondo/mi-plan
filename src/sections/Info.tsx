import { useState } from 'react';
import plan from '../data/plan.json';
import type { PlanData } from '../types/plan';
import { SectionLabel } from '../components/SectionLabel';
import { RuleList } from '../components/RuleList';

const data = plan as unknown as PlanData;

type View = 'suplementos' | 'reglas';

export function Info() {
  const [view, setView] = useState<View>('suplementos');

  return (
    <div className="p-4">
      <div className="flex gap-1.5 mb-3.5 bg-surface2 rounded p-1 border border-border">
        <button
          onClick={() => setView('suplementos')}
          className={`flex-1 py-2 px-2 rounded text-[13px] font-mono font-semibold transition-colors ${
            view === 'suplementos' ? 'bg-accent-dim text-accent' : 'text-sub'
          }`}
        >
          💊 Suplementos
        </button>
        <button
          onClick={() => setView('reglas')}
          className={`flex-1 py-2 px-2 rounded text-[13px] font-mono font-semibold transition-colors ${
            view === 'reglas' ? 'bg-accent-dim text-accent' : 'text-sub'
          }`}
        >
          ✓ Reglas
        </button>
      </div>

      {view === 'suplementos' ? (
        <>
          <SectionLabel>Tu pedido Myprotein</SectionLabel>
          {data.supplements.map((sup, i) => (
            <div key={i} className="bg-surface border border-border rounded-md p-3.5 px-4 mb-2.5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-11 h-11 rounded flex items-center justify-center text-[22px] flex-shrink-0 bg-surface2 border border-border">
                  {sup.icon}
                </div>
                <div>
                  <div className="text-[15px] font-bold text-text">{sup.name}</div>
                  <div className="text-xs text-sub mt-0.5 font-mono">{sup.brand}</div>
                </div>
              </div>
              {sup.rows.map((row, ri) => (
                <div
                  key={ri}
                  className="flex justify-between items-start gap-3 py-[7px] border-b border-border last:border-b-0 text-[13px]"
                >
                  <span className="text-sub flex-shrink-0">{row.key}</span>
                  <span className="font-mono font-semibold text-right text-text">{row.val}</span>
                </div>
              ))}
            </div>
          ))}

          {data.suplRules[0] && (
            <>
              <SectionLabel>Rutina diaria de suplementos</SectionLabel>
              <RuleList rules={data.suplRules[0]} />
            </>
          )}
        </>
      ) : (
        <>
          <SectionLabel>Las reglas inamovibles</SectionLabel>
          <RuleList rules={data.reglas.inamovibles} />

          <SectionLabel>Cómo medir el progreso</SectionLabel>
          <RuleList rules={data.reglas.progreso} />

          <SectionLabel>Tuppers rápidos para el turno</SectionLabel>
          <RuleList rules={data.reglas.tuppers} />
        </>
      )}
    </div>
  );
}
