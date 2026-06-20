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
    <div className="min-h-screen pb-[90px]">
      <header className="px-[18px] pt-[54px] pb-4 bg-bg border-b border-border sticky top-0 z-50 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xl font-bold tracking-tight flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent inline-block" />
              Mi Plan
            </div>
            <div className="text-xs text-sub mt-0.5">{data.header.sub}</div>
          </div>
          <div className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-accent-dim text-accent border border-accent/20">
            {data.header.badge}
          </div>
        </div>
      </header>

      <main>
        <Section />
      </main>

      <BottomNav active={section} onChange={setSection} />
    </div>
  );
}

export default App;
