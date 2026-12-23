import { useState } from 'react';
import plan from '../data/plan.json';
import type { Meal, PlanData, ShiftKey } from '../types/plan';
import { Card } from '../components/Card';
import { DayDial } from '../components/DayDial';
import { FreeBlockDetail } from '../components/FreeBlockDetail';
import { MacroSummary } from '../components/MacroSummary';
import { MealDetail } from '../components/MealDetail';
import { Panel } from '../components/Panel';
import { Sheet } from '../components/Sheet';
import { ShiftTabs } from '../components/ShiftTabs';
import { useIsDesk } from '../hooks/useMediaQuery';
import { useNow } from '../hooks/useNow';
import { useShift } from '../hooks/useShift';
import { mealStates, minutesOfDay, parseTime, splitMealTime } from '../lib/clock';
import { stripEmoji } from '../lib/text';

const data = plan as unknown as PlanData;

type Selection = { kind: 'meal' | 'block'; index: number } | { kind: 'shift' };

export function Nutricion() {
  const [shift, setShift] = useShift();
  const [selection, setSelection] = useState<Selection | null>(null);
  const [variants, setVariants] = useState<Record<string, number>>({});
  const isDesk = useIsDesk();
  const now = useNow();

  const { meals, clock, badgeText, alertText, freeBlocks } = data.shifts[shift];
  const { next } = mealStates(
    meals.map((m) => parseTime(m.time) ?? 0),
    minutesOfDay(now),
  );
  const [shiftName, ...shiftDetails] = stripEmoji(badgeText).split(' · ');

  function changeShift(key: ShiftKey) {
    setShift(key);
    setSelection(null);
  }

  const mealDetail = (meal: Meal) => (
    <MealDetail
      meal={meal}
      variantIdx={variants[meal.id] ?? 0}
      onVariant={(i) => setVariants((prev) => ({ ...prev, [meal.id]: i }))}
    />
  );

  // On desktop the pane is never empty: it falls back to the next meal.
  const shownMeal = selection?.kind === 'meal' ? selection.index : selection?.kind === 'block' ? null : next;
  const shownTime = splitMealTime(meals[shownMeal ?? next].time);
  const isActive = (index: number) => isDesk && shownMeal === index;

  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-2.5 land:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] land:grid-rows-1 land:gap-3 desk:grid-cols-[clamp(340px,100dvh-370px,42%)_minmax(0,1fr)] desk:grid-rows-1 desk:gap-4">
      <div className="flex min-h-0 flex-col gap-2.5 desk:gap-4">
        <Panel className="flex min-h-[252px] flex-1 flex-col p-2.5 pb-3 desk:p-3 desk:pb-4">
          <ShiftTabs value={shift} onChange={changeShift} />
          <div className="mt-2 flex min-h-0 flex-1 flex-col">
            <DayDial
              key={shift}
              meals={meals}
              clock={clock}
              now={now}
              onSelectMeal={(index) => setSelection({ kind: 'meal', index })}
            />
          </div>
        </Panel>
        <div className="land:hidden">
          <MacroSummary macros={data.macros} />
        </div>
      </div>

      <div className="flex min-h-0 min-w-0 flex-col gap-2.5 desk:gap-4">
        <div className="hidden land:block">
          <MacroSummary macros={data.macros} />
        </div>

        <div className="hidden shrink-0 px-1 desk:block">
          <div className="flex flex-wrap items-baseline gap-x-4">
            <h1 className="display text-[30px]">{shiftName}</h1>
            <p className="text-[15px] font-semibold text-accent">{shiftDetails.join(' · ')}</p>
          </div>
          <p className="mt-1.5 text-[14px] leading-snug text-sub roomy:text-[16px] roomy:leading-normal">{alertText}</p>
        </div>

        {freeBlocks.length > 0 && (
          <div className="hidden shrink-0 grid-cols-3 gap-2 desk:grid">
            {freeBlocks.map((block, index) => (
              <Tile
                key={index}
                active={selection?.kind === 'block' && selection.index === index}
                onClick={() => setSelection({ kind: 'block', index })}
              >
                <span className="text-[14px] leading-tight font-bold">{block.title}</span>
              </Tile>
            ))}
          </div>
        )}

        <div
          key={shift}
          className={`stagger-in grid shrink-0 gap-2 tab:auto-cols-fr tab:grid-flow-col tab:grid-cols-none land:min-h-0 land:flex-1 desk:auto-cols-fr desk:grid-flow-col desk:grid-cols-none ${
            meals.length > 5 ? 'grid-cols-4' : 'grid-cols-3'
          }`}
        >
          {meals.map((meal, index) => (
            <Tile
              key={meal.id}
              active={isActive(index)}
              // Seven tiles in a grid of eight: the longest name takes the spare one.
              className={meals.length > 5 && meal.name.length > 20 ? 'col-span-2 tab:col-span-1 desk:col-span-1' : ''}
              onClick={() => setSelection({ kind: 'meal', index })}>
              <span className={`num text-[21px] leading-none ${index === next && !isActive(index) ? 'text-accent' : ''}`}>
                {splitMealTime(meal.time).hour}
              </span>
              <span className="mt-1.5 text-[13px] leading-tight font-semibold roomy:text-[14px]">{meal.name}</span>
              {index === next && <span className="mt-auto pt-1 text-[12px] leading-tight font-semibold hidden tab:block desk:block">Próxima</span>}
            </Tile>
          ))}
          <Tile
            className="desk:hidden"
            onClick={() => setSelection({ kind: 'shift' })}>
            <span className="num text-[21px] leading-none">+ info</span>
            <span className="mt-1.5 text-[13px] leading-tight font-semibold">{shiftName}</span>
          </Tile>
        </div>

        {isDesk && (
          <Card
            key={`${shift}-${selection?.kind}-${shownMeal}`}
            title={selection?.kind === 'block' ? freeBlocks[selection.index].title : meals[shownMeal ?? next].name}
            className="scroller flex-1 overflow-y-auto"
            action={
              selection?.kind !== 'block' && (
                <p className="text-[14px] text-sub">
                  <strong className="num text-[16px] text-text">{shownTime.hour}</strong> · {shownTime.context}
                </p>
              )
            }
          >
            {selection?.kind === 'block' ? (
              <FreeBlockDetail block={freeBlocks[selection.index]} />
            ) : (
              mealDetail(meals[shownMeal ?? next])
            )}
          </Card>
        )}
      </div>

      {!isDesk && selection?.kind === 'meal' && (
        <Sheet title={meals[selection.index].name} onClose={() => setSelection(null)}>
          {mealDetail(meals[selection.index])}
        </Sheet>
      )}
      {!isDesk && (selection?.kind === 'shift' || selection?.kind === 'block') && (
        <Sheet title={shiftName} onClose={() => setSelection(null)}>
          <p className="text-[15px] font-semibold text-accent">{shiftDetails.join(' · ')}</p>
          <p className="mt-2 text-[16px] leading-relaxed text-sub">{alertText}</p>
          <p className="mt-4 text-[14px] text-sub">
            {data.header.sub} · {data.header.badge}
          </p>
          {freeBlocks.map((block, i) => (
            <section key={i} className="mt-6">
              <h3 className="text-[18px] font-bold">{block.title}</h3>
              <FreeBlockDetail block={block} />
            </section>
          ))}
        </Sheet>
      )}
    </div>
  );
}

function Tile({
  active = false,
  onClick,
  children,
  className = '',
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-h-[76px] short:min-h-[62px] short:py-1.5 min-w-0 flex-col rounded-2xl px-2.5 py-2.5 text-left transition-colors desk:min-h-11 roomy:min-h-[52px] desk:px-2.5 desk:py-2 roomy:px-3 roomy:py-4 ${
        active ? 'bg-accent text-ink' : 'bg-surface hover:bg-surface2'
      } ${className}`}
    >
      {children}
    </button>
  );
}
