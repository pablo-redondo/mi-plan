import { useState } from 'react';
import type { GymDay } from '../types/plan';

export function GymDayAccordion({ day }: { day: GymDay }) {
  const [open, setOpen] = useState(false);
  const compoundCount = day.exercises.filter((e) => e.type === 'compound').length;
  const isolationCount = day.exercises.length - compoundCount;

  return (
    <div className="mb-2">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex justify-between items-center px-4 py-3.5 bg-surface border border-border rounded-md text-sm font-semibold text-text"
      >
        <div className="flex items-center gap-2.5">
          <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded bg-surface2 border border-border text-text">
            {day.badge}
          </span>
          {day.title}
        </div>
        <span className={`text-sub2 text-sm transition-transform ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>

      {open && (
        <div className="bg-surface border border-t-0 border-border rounded-b-md px-4 pb-3.5 -mt-2 mb-2">
          <div className="grid grid-cols-3 gap-2 py-3 border-b border-border mb-1">
            <Stat label="Duración" value={day.duration} />
            <Stat label="Descanso compuestos" value={day.restCompound} />
            <Stat label="Descanso aislam." value={day.restIsolation} />
          </div>

          <div className="flex gap-3 text-[10px] font-mono text-sub2 uppercase tracking-wide pb-2.5 border-b border-border mb-1">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-accent inline-block" />
              {compoundCount} compuestos
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 border border-sub2 inline-block" />
              {isolationCount} aislamientos
            </span>
          </div>

          {day.exercises.map((ex, i) => (
            <div key={i} className="py-3 border-b border-border last:border-b-0">
              <div className="flex items-start gap-2.5">
                <div className="text-[11px] font-mono font-bold text-sub2 min-w-[18px] pt-px">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap mb-1">
                    <span className="text-[13px] font-semibold text-text">{ex.name}</span>
                    {ex.clave && (
                      <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-accent-dim text-accent">
                        CLAVE
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 text-[11px] font-mono text-sub mb-1">
                    <span className="flex items-center gap-1">
                      <span
                        className={`w-1.5 h-1.5 inline-block ${
                          ex.type === 'compound' ? 'bg-accent' : 'border border-sub2'
                        }`}
                      />
                      {ex.type === 'compound' ? 'COMPUESTO' : 'AISLAMIENTO'}
                    </span>
                    <span className="text-sub2">·</span>
                    <span>{ex.sets}</span>
                    <span className="text-sub2">·</span>
                    <span>{ex.reps}</span>
                    <span className="text-sub2">·</span>
                    <span>{ex.type === 'compound' ? day.restCompound : day.restIsolation} desc.</span>
                  </div>

                  {ex.note && <div className="text-xs text-sub italic leading-snug">{ex.note}</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface2 border border-border rounded px-2.5 py-2">
      <div className="text-[9px] font-mono text-sub2 uppercase tracking-wide mb-1 truncate">{label}</div>
      <div className="text-[13px] font-mono font-bold text-text tabular-nums">{value}</div>
    </div>
  );
}
