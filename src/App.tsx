import { useEffect } from 'react';
import plan from './data/plan.json';
import type { PlanData } from './types/plan';
import { MainNav } from './components/MainNav';
import { useNow } from './hooks/useNow';
import { useRoute } from './hooks/useRoute';
import { isNightTime } from './lib/clock';
import type { Route } from './lib/route';
import { Nutricion } from './sections/Nutricion';
import { Gym } from './sections/Gym';
import { Info } from './sections/Info';
import { Compra } from './sections/Compra';

const data = plan as unknown as PlanData;

const TITLES: Record<Route['section'], string> = { nutricion: 'Nutrición', gym: 'Gym', info: 'Info', compra: 'Compra' };

function Screen({ route }: { route: Route }) {
  switch (route.section) {
    case 'nutricion':
      return <Nutricion />;
    case 'gym':
      return <Gym view={route.view} />;
    case 'info':
      return <Info view={route.view} />;
    case 'compra':
      return <Compra />;
  }
}

function App() {
  const route = useRoute();
  const { section } = route;
  const now = useNow();

  useEffect(() => {
    document.title = `${TITLES[section]} · Mi Plan`;
  }, [section]);

  return (
    // h-dvh + overflow-hidden on the shell means the *page itself* never
    // scrolls. Sections are laid out to fill <main> exactly; it only scrolls
    // as a fallback on screens too small to hold a section's minimum sizes.
    // Keeping the scroll out of the document also sidesteps iOS Safari's
    // rubber-band overscroll.
    <div data-night={isNightTime(now)} className="flex h-dvh flex-col overflow-hidden land:flex-row">
      <header className="flex short:hidden shrink-0 items-center justify-between gap-4 pt-[calc(10px+env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-2.5 pl-[max(1rem,env(safe-area-inset-left))] tab:px-6 land:w-[calc(96px+env(safe-area-inset-left))] land:flex-col land:justify-start land:pt-4 land:pr-2.5 land:pl-[calc(0.75rem+env(safe-area-inset-left))] desk:hidden">
        <Brand />
        <div className="hidden land:block land:w-full">
          <MainNav active={section} />
        </div>
        <time dateTime={now.toISOString().slice(0, 10)} className="text-[14px] text-sub first-letter:uppercase land:hidden">
          {now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
        </time>
      </header>

      {/* Keyed by section so each one opens scrolled to the top. */}
      <main
        key={section}
        className="page scroller min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]"
      >
        <div className="big-screen-zoom mx-auto h-full max-w-[1760px] pr-[max(1rem,env(safe-area-inset-right))] pb-2.5 pl-[max(1rem,env(safe-area-inset-left))] short:pt-[max(10px,env(safe-area-inset-top))] tab:px-6 land:py-3 land:pl-1 desk:px-5 desk:pt-4 desk:pb-3">
          <Screen route={route} />
        </div>
      </main>

      {/* On desktop the brand and the profile share this bar, so nothing else takes height or width. */}
      <div className="bottom-bar big-screen-zoom shrink-0 px-4 pb-[max(10px,env(safe-area-inset-bottom))] land:hidden desk:grid desk:grid-cols-[1fr_auto_1fr] desk:items-center desk:gap-6 desk:px-6 desk:pb-3">
        <div className="hidden desk:block">
          <Brand />
        </div>
        <MainNav active={section} />
        <Profile className="hidden text-right desk:block" />
      </div>
    </div>
  );
}

function Brand() {
  return (
    <div className="display flex items-center gap-2.5 text-[20px] whitespace-nowrap land:text-[15px]">
      <span aria-hidden="true" className="inline-block size-3.5 shrink-0 -rotate-6 rounded-[3px] bg-accent land:hidden" />
      Mi Plan
    </div>
  );
}

function Profile({ className }: { className: string }) {
  return (
    <div className={`text-[12px] leading-snug text-sub [font-stretch:90%] roomy:text-[13px] ${className}`}>
      <div className="desk:whitespace-nowrap">{data.header.sub}</div>
      <div className="font-semibold text-text">{data.header.badge}</div>
    </div>
  );
}

export default App;
