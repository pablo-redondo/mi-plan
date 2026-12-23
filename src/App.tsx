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
    // scrolls — only <main> does. That sidesteps iOS Safari's rubber-band
    // overscroll entirely (no document-level bounce = nothing can reveal
    // content past the header/nav), which overscroll-behavior alone didn't
    // reliably stop on the document body.
    <div data-night={isNightTime(now)} className="relative flex h-dvh flex-col overflow-hidden rail:flex-row">
      <header className="flex shrink-0 items-center justify-between gap-4 pt-[calc(14px+env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-3 pl-[max(1rem,env(safe-area-inset-left))] split:px-6 rail:w-[104px] rail:flex-col rail:justify-start rail:gap-6 rail:pt-5 rail:pr-3 rail:pl-[max(0.75rem,env(safe-area-inset-left))] wide:w-[248px] wide:items-stretch wide:gap-9 wide:px-5 wide:pt-8 wide:pb-7">
        <div className="display flex items-center gap-2.5 text-[21px] whitespace-nowrap rail:text-[15px] wide:px-3 wide:text-[26px]">
          <span aria-hidden="true" className="inline-block size-3.5 shrink-0 -rotate-6 rounded-[3px] bg-accent rail:hidden wide:block wide:size-4" />
          Mi Plan
        </div>

        {/* On phones and tablets the nav floats over the content instead. */}
        <div className="hidden rail:block rail:w-full">
          <MainNav active={section} onChange={setSection} />
        </div>

        <div className="text-right text-[12.5px] leading-snug text-sub [font-stretch:92%] rail:hidden wide:mt-auto wide:block wide:px-3 wide:text-left wide:text-[14px]">
          <div>{data.header.sub}</div>
          <div className="font-semibold text-text">{data.header.badge}</div>
        </div>
      </header>

      {/* Keyed by section so each one opens scrolled to the top. */}
      <main
        key={section}
        className="scroller min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]"
      >
        <div className="mx-auto max-w-[1240px] pt-1 pr-[max(1rem,env(safe-area-inset-right))] pb-[calc(112px+env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] split:px-6 rail:pt-5 rail:pb-10 wide:px-8 wide:pt-8">
          <Section />
        </div>
      </main>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg via-bg/80 to-transparent px-4 pt-10 pb-[max(14px,env(safe-area-inset-bottom))] rail:hidden">
        <div className="pointer-events-auto mx-auto max-w-[420px]">
          <MainNav active={section} onChange={setSection} />
        </div>
      </div>
    </div>
  );
}

export default App;
