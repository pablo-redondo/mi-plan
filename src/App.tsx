import { useState } from 'react';
import plan from './data/plan.json';
import type { PlanData } from './types/plan';
import { MainNav, type SectionKey } from './components/MainNav';
import { useNow } from './hooks/useNow';
import { isNightTime } from './lib/clock';
import { Nutricion } from './sections/Nutricion';
import { Gym } from './sections/Gym';
import { Info } from './sections/Info';
import { Compra } from './sections/Compra';

const data = plan as unknown as PlanData;

const SECTIONS: Record<SectionKey, React.ComponentType> = {
  nutricion: Nutricion,
  gym: Gym,
  info: Info,
  compra: Compra,
};

function App() {
  const [section, setSection] = useState<SectionKey>('nutricion');
  const now = useNow();
  const Section = SECTIONS[section];

  return (
    // h-dvh + overflow-hidden on the shell means the *page itself* never
    // scrolls. Sections are laid out to fill <main> exactly; it only scrolls
    // as a fallback on screens too small to hold a section's minimum sizes.
    // Keeping the scroll out of the document also sidesteps iOS Safari's
    // rubber-band overscroll.
    <div data-night={isNightTime(now)} className="flex h-dvh flex-col overflow-hidden rail:flex-row">
      <header className="flex short:hidden shrink-0 items-center justify-between gap-4 pt-[calc(10px+env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-2.5 pl-[max(1rem,env(safe-area-inset-left))] tab:px-6 rail:w-[calc(96px+env(safe-area-inset-left))] rail:flex-col rail:justify-start rail:gap-4 rail:pt-4 rail:pr-2.5 rail:pl-[calc(0.75rem+env(safe-area-inset-left))] wide:w-[208px] wide:items-stretch wide:gap-8 wide:px-4 wide:pt-7 wide:pb-6">
        <div className="display flex items-center gap-2.5 text-[20px] whitespace-nowrap rail:text-[15px] wide:px-3 wide:text-[24px]">
          <span aria-hidden="true" className="inline-block size-3.5 shrink-0 -rotate-6 rounded-[3px] bg-accent rail:hidden wide:inline-block" />
          Mi Plan
        </div>

        <div className="hidden rail:block rail:w-full">
          <MainNav active={section} onChange={setSection} />
        </div>

        <div className="text-right text-[12px] leading-snug text-sub [font-stretch:90%] rail:hidden wide:mt-auto wide:block wide:px-3 wide:text-left wide:text-[14px]">
          <div>{data.header.sub}</div>
          <div className="font-semibold text-text">{data.header.badge}</div>
        </div>
      </header>

      {/* Keyed by section so each one opens scrolled to the top. */}
      <main
        key={section}
        className="scroller min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]"
      >
        <div className="mx-auto h-full max-w-[1760px] pr-[max(1rem,env(safe-area-inset-right))] pb-2.5 pl-[max(1rem,env(safe-area-inset-left))] short:pt-[max(10px,env(safe-area-inset-top))] tab:px-6 land:py-3 land:pl-1 desk:py-5 desk:pr-6 desk:pl-2">
          <Section />
        </div>
      </main>

      <div className="shrink-0 px-4 pb-[max(10px,env(safe-area-inset-bottom))] rail:hidden">
        <MainNav active={section} onChange={setSection} />
      </div>
    </div>
  );
}

export default App;
