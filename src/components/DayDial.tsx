import { useId } from 'react';
import type { Meal, ShiftClock } from '../types/plan';
import {
  dialArc,
  dialPoint,
  formatDuration,
  mealStates,
  minutesOfDay,
  parseTime,
  splitMealTime,
} from '../lib/clock';
import { Icon } from './Icon';

const SIZE = 360;
const C = SIZE / 2;
const R_MEALS = 154;
const R_WORK = 119;
const BAND = 28;

const pct = (v: number) => `${(v / SIZE) * 100}%`;
const hourLabel = (hhmm: string) => String(parseInt(hhmm, 10));

/**
 * The whole day on a 24h face, noon at the top: meals on the outer ring, work
 * shift and gym on the inner band, a hand for the current time and the next
 * meal in the middle.
 */
export function DayDial({
  meals,
  clock,
  now,
  onSelectMeal,
}: {
  meals: Meal[];
  clock: ShiftClock;
  now: Date;
  onSelectMeal: (index: number) => void;
}) {
  const arcId = useId();
  const nowMin = minutesOfDay(now);
  const times = meals.map((m) => parseTime(m.time) ?? 0);
  const { states, next, inMinutes } = mealStates(times, nowMin);
  const nextMeal = meals[next];

  const handFrom = dialPoint(nowMin, R_WORK - BAND / 2 - 6, C);
  const handTo = dialPoint(nowMin, R_MEALS + 20, C);
  const gym = dialPoint(parseTime(clock.gym) ?? 0, R_WORK, C);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* As big as the free space allows, whichever side runs out first. */}
      <div className="grid min-h-[190px] flex-1 place-items-center [container-type:size]">
        <div className="@container relative aspect-square w-[min(100cqw,100cqh,760px)]">
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 size-full" aria-hidden="true">
            <circle cx={C} cy={C} r={R_WORK} fill="none" stroke="currentColor" strokeWidth={BAND} opacity={0.1} />
            <circle cx={C} cy={C} r={R_MEALS} fill="none" stroke="currentColor" strokeWidth={2} opacity={0.28} />

            {Array.from({ length: 24 }, (_, h) => {
              const p = dialPoint(h * 60, h % 6 === 0 ? 87 : 92, C);
              return h % 6 === 0 ? (
                <text
                  key={h}
                  x={p.x}
                  y={p.y + 5}
                  textAnchor="middle"
                  className="num fill-current text-[14px]"
                >
                  {h}
                </text>
              ) : (
                <circle key={h} cx={p.x} cy={p.y} r={h % 3 === 0 ? 1.8 : 1.1} className="fill-current" opacity={0.5} />
              );
            })}

            {clock.work && <WorkArc id={arcId} work={clock.work} />}

            <g strokeLinecap="round">
              <line x1={handFrom.x} y1={handFrom.y} x2={handTo.x} y2={handTo.y} className="stroke-panel" strokeWidth={10} />
              <line x1={handFrom.x} y1={handFrom.y} x2={handTo.x} y2={handTo.y} stroke="currentColor" strokeWidth={4} />
            </g>
          </svg>

          <span
            className="pop-in absolute flex size-[9.5%] -translate-1/2 items-center justify-center rounded-full bg-onpanel text-panel ring-3 ring-panel"
            style={{ left: pct(gym.x), top: pct(gym.y), animationDelay: '250ms' }}
            title={`Gym a las ${clock.gym}`}
          >
            <Icon name="dumbbell" className="size-[62%]" />
          </span>

          {meals.map((meal, i) => {
            const p = dialPoint(times[i], R_MEALS, C);
            const state = states[i];
            return (
              <button
                key={meal.id}
                type="button"
                onClick={() => onSelectMeal(i)}
                aria-label={`${meal.name}, ${splitMealTime(meal.time).hour}`}
                className="group absolute flex size-11 -translate-1/2 items-center justify-center rounded-full"
                style={{ left: pct(p.x), top: pct(p.y) }}
              >
                {state === 'next' && <span className="pulse-ring absolute size-9 rounded-full bg-onpanel opacity-0" />}
                <span
                  className={`num pop-in relative flex items-center justify-center rounded-full ring-3 ring-panel transition-transform group-hover:scale-110 ${
                    state === 'next' ? 'size-9 text-[18px]' : 'size-7 text-[15px]'
                  } ${
                    state === 'past'
                      ? 'border-2 border-onpanel bg-panel text-onpanel'
                      : 'bg-onpanel text-panel'
                  }`}
                  style={{ animationDelay: `${150 + i * 60}ms` }}
                >
                  {i + 1}
                </span>
              </button>
            );
          })}

          <div className="pointer-events-none absolute inset-0 m-auto flex h-fit w-[42%] flex-col items-center text-center leading-tight">
            <span className="text-[max(12px,3.6cqw)] font-medium @max-[230px]:hidden">Próxima comida</span>
            <span className="num my-[1cqw] text-[15.5cqw] leading-[0.95]">{splitMealTime(nextMeal.time).hour}</span>
            <span className="text-[max(13px,4.1cqw)] font-bold text-balance">{nextMeal.name}</span>
            <span className="mt-[1cqw] text-[max(12px,3.6cqw)] @max-[230px]:hidden">
              {inMinutes === 0 ? 'ahora' : `en ${formatDuration(inMinutes)}`}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-2 flex shrink-0 flex-wrap justify-center short:hidden gap-x-5 gap-y-1 text-[13px] font-semibold land:hidden desk:text-[14px]">
        <span className="flex items-center gap-1.5">
          <Icon name="dumbbell" className="size-[18px]" />
          Gym a las {clock.gym}
        </span>
        <span className="flex items-center gap-1.5">
          {clock.work && <span aria-hidden="true" className="h-2.5 w-[18px] rounded-[2px] bg-onpanel" />}
          {clock.work ? `Trabajo ${hourLabel(clock.work.start)}–${hourLabel(clock.work.end)} h` : 'Sin turno'}
        </span>
      </div>
    </div>
  );
}

function WorkArc({ id, work }: { id: string; work: { start: string; end: string } }) {
  const start = parseTime(work.start) ?? 0;
  const end = parseTime(work.end) ?? 0;
  const mid = (start + ((end - start + 1440) % 1440) / 2) % 1440;
  // Text on the lower half of the face would hang upside down, so flip it.
  const flip = mid > 18 * 60 || mid < 6 * 60;

  return (
    <g>
      <path
        key={work.start}
        d={dialArc(start, end, R_WORK, C)}
        pathLength={1}
        fill="none"
        stroke="currentColor"
        strokeWidth={BAND}
        className="draw-arc"
      />
      <path id={id} d={dialArc(start, end, R_WORK + (flip ? 5 : -5), C, flip)} fill="none" />
      <text className="fill-panel text-[15px] font-bold" textAnchor="middle">
        <textPath href={`#${id}`} startOffset="50%">
          Trabajo
        </textPath>
      </text>
    </g>
  );
}
