import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import plan from '../data/plan.json';
import type { PlanData, ShiftKey } from '../types/plan';
import { DayDial } from '../components/DayDial';
import { FreeBlockCard } from '../components/FreeBlockCard';
import { MacroSummary } from '../components/MacroSummary';
import { MealCard } from '../components/MealCard';
import { Panel, SplitLayout } from '../components/Panel';
import { SectionLabel } from '../components/SectionLabel';
import { ShiftTabs } from '../components/ShiftTabs';
import { useNow } from '../hooks/useNow';
import { useShift } from '../hooks/useShift';
import { mealStates, minutesOfDay, parseTime } from '../lib/clock';
import { stripEmoji } from '../lib/text';

const data = plan as unknown as PlanData;

export function Nutricion() {
  const [shift, setShift] = useShift();
  const [openMeals, setOpenMeals] = useState<Record<string, boolean>>({});
  const mealRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const now = useNow();

  const { meals, clock, badgeText, alertText, freeBlocks } = data.shifts[shift];
  const { states } = mealStates(
    meals.map((m) => parseTime(m.time) ?? 0),
    minutesOfDay(now),
  );
  const [shiftName, ...shiftDetails] = stripEmoji(badgeText).split(' · ');

  function changeShift(next: ShiftKey) {
    setShift(next);
    setOpenMeals({});
  }

  function showMeal(index: number) {
    const { id } = meals[index];
    const card = mealRefs.current[id];
    // Open it at full height straight away: while it's still growing there may
    // not be enough page below to scroll the card up to the top.
    const body = card?.querySelector<HTMLElement>('.collapse-grid');
    if (body) body.style.transition = 'none';
    flushSync(() => setOpenMeals((prev) => ({ ...prev, [id]: true })));
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    card?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    requestAnimationFrame(() => {
      if (body) body.style.transition = '';
    });
  }

  return (
    <SplitLayout
      aside={
        <Panel className="p-3 pb-5">
          <ShiftTabs value={shift} onChange={changeShift} />
          <div className="mt-3 px-1">
            <DayDial key={shift} meals={meals} clock={clock} now={now} onSelectMeal={showMeal} />
          </div>
        </Panel>
      }
    >
      <div className="mb-7">
        <h1 className="display text-[30px] text-balance wide:text-[38px]">{shiftName}</h1>
        <p className="mt-1.5 text-[15px] font-semibold text-accent">{shiftDetails.join(' · ')}</p>
        <p className="mt-2 max-w-[62ch] text-[16px] leading-relaxed text-sub">{alertText}</p>
      </div>

      <SectionLabel>Objetivo del día</SectionLabel>
      <MacroSummary macros={data.macros} />

      {freeBlocks.length > 0 && (
        <>
          <SectionLabel>Según qué días libres sean</SectionLabel>
          {freeBlocks.map((block, i) => (
            <FreeBlockCard key={i} block={block} />
          ))}
        </>
      )}

      <SectionLabel>Comidas</SectionLabel>
      <div className="stagger-in" key={shift}>
        {meals.map((meal, i) => (
          <MealCard
            key={meal.id}
            ref={(el) => {
              mealRefs.current[meal.id] = el;
            }}
            meal={meal}
            index={i}
            state={states[i]}
            open={openMeals[meal.id] ?? false}
            onToggle={() => setOpenMeals((prev) => ({ ...prev, [meal.id]: !prev[meal.id] }))}
          />
        ))}
      </div>
    </SplitLayout>
  );
}
