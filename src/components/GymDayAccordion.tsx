import { useState } from 'react';
import type { GymDay } from '../types/plan';
import { parseStyle } from '../lib/parseStyle';

export function GymDayAccordion({ day }: { day: GymDay }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-2">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex justify-between items-center px-4 py-3.5 bg-surface border border-border rounded-md text-sm font-semibold text-text"
      >
        <div className="flex items-center gap-2.5">
          <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded" style={parseStyle(day.badgeStyle)}>
            {day.badge}
          </span>
          {day.title}
        </div>
        <span className={`text-sub2 text-sm transition-transform ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>

      {open && (
        <div className="bg-surface border border-t-0 border-border rounded-b-md px-4 pb-3.5 -mt-2 mb-2">
          <div className="flex gap-3 text-xs font-mono text-sub pt-2 pb-2.5 border-b border-border mb-1">
            <span>⏱ {day.duration}</span>
            <span>💤 {day.rest}</span>
          </div>
          {day.exercises.map((ex, i) => (
            <div key={i} className="py-2.5 border-b border-border last:border-b-0">
              <div className="flex items-start gap-2.5">
                <div className="text-[11px] font-mono font-bold text-accent min-w-[18px] pt-px">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div className="flex-1">
                  <div className="text-[13px] font-semibold text-text mb-0.5">
                    {ex.name}
                    {ex.clave && (
                      <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded ml-1 bg-accent-dim text-accent">
                        CLAVE
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2 text-xs font-mono text-sub flex-wrap">
                    <span>■ {ex.sets}</span>
                    <span>○ {ex.reps}</span>
                  </div>
                  {ex.note && <div className="text-xs text-sub mt-1 italic leading-snug">{ex.note}</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
