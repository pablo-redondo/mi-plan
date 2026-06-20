import { useState } from 'react';
import plan from './data/plan.json';
import type { PlanData } from './types/plan';
import { BottomNav, type SectionKey } from './components/BottomNav';
import { Nutricion } from './sections/Nutricion';
import { Gym } from './sections/Gym';
import { Suplementos } from './sections/Suplementos';
import { Reglas } from './sections/Reglas';

const data = plan as unknown as PlanData;

const SECTIONS: Record<SectionKey, React.ComponentType> = {
  nutricion: Nutricion,
  gym: Gym,
  suplementos: Suplementos,
  reglas: Reglas,
};

function App() {
  const [section, setSection] = useState<SectionKey>('nutricion');
  const Section = SECTIONS[section];

  return (
    // h-dvh + overflow-hidden on the shell means the *page itself* never
    // scrolls — only <main> does. That sidesteps iOS Safari's rubber-band
    // overscroll entirely (no document-level bounce = nothing can reveal
    // content past the header/nav), which overscroll-behavior alone didn't
    // reliably stop on the document body.
    <div className="h-dvh flex flex-col overflow-hidden">
      <header className="relative shrink-0 px-[18px] pt-[calc(20px+env(safe-area-inset-top))] pb-4 bg-bg z-50">
        <div className="flex items-end justify-between">
          <div>
            <div className="font-display text-lg leading-none tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-accent inline-block -rotate-3" />
              MI PLAN
            </div>
            <div className="text-xs text-sub mt-1.5 font-mono">{data.header.sub}</div>
          </div>
          <div className="text-[11px] font-mono font-semibold px-2.5 py-1 bg-accent-dim text-accent border border-accent/30">
            {data.header.badge}
          </div>
        </div>
        <div
          className="absolute bottom-0 left-0 right-0 h-[3px]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-45deg, var(--accent) 0, var(--accent) 6px, transparent 6px, transparent 12px)',
            opacity: 0.6,
          }}
        />
      </header>

      <main className="flex-1 min-h-0 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]">
        <Section />
      </main>

      <BottomNav active={section} onChange={setSection} />
    </div>
  );
}

export default App;
