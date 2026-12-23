import { useState, type Ref } from 'react';
import type { Meal } from '../types/plan';
import { splitMealTime, type MealState } from '../lib/clock';
import { Collapse } from './Collapse';
import { Icon } from './Icon';

export function MealCard({
  meal,
  index,
  state,
  open,
  onToggle,
  ref,
}: {
  meal: Meal;
  index: number;
  state: MealState;
  open: boolean;
  onToggle: () => void;
  ref?: Ref<HTMLDivElement>;
}) {
  const [variantIdx, setVariantIdx] = useState(0);
  const variant = meal.variants[variantIdx];
  const { hour, context } = splitMealTime(meal.time);
  const isNext = state === 'next';

  return (
    <div
      ref={ref}
      className={`@container mb-2.5 scroll-mt-3 overflow-hidden rounded-card transition-colors ${open ? 'bg-surface2' : 'bg-surface hover:bg-surface2'}`}
    >
      <button
        type="button"
        aria-expanded={open}
        className="flex min-h-[76px] w-full items-center gap-4 rounded-card px-4 py-3.5 text-left -outline-offset-2 @lg:px-5"
        onClick={onToggle}
      >
        <span className="w-[58px] shrink-0">
          <span className={`num block text-[25px] leading-none ${isNext ? 'text-accent' : 'text-text'}`}>{hour}</span>
          <span className="mt-1 block text-[13px] text-sub">Comida {index + 1}</span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[17px] leading-snug font-bold">
            {meal.name}
            {isNext && (
              <span className="rounded-full bg-accent px-2 py-0.5 text-[12px] leading-tight font-bold text-ink">
                Próxima
              </span>
            )}
          </span>
          <span className="mt-0.5 block text-[14px] leading-snug text-sub">{context}</span>
        </span>
        <Icon
          name="chevron"
          className={`size-5 text-sub transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <Collapse open={open}>
        <div className="px-4 pb-5 @lg:px-5">
          <div className="mb-4 grid grid-cols-3 gap-1.5" role="group" aria-label="Opciones de menú">
            {meal.variants.map((v, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={i === variantIdx}
                title={v.title}
                onClick={() => setVariantIdx(i)}
                className={`min-h-11 rounded-xl text-[14px] font-semibold transition-colors ${
                  i === variantIdx ? 'bg-accent text-ink' : 'bg-surface3 text-text hover:bg-surface3/70'
                }`}
              >
                Opción {i + 1}
              </button>
            ))}
          </div>

          <div className="grid gap-x-8 gap-y-5 @2xl:grid-cols-2">
            <div>
              <h3 className="display text-[23px] text-balance">{variant.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-sub">{variant.desc}</p>

              <dl className="mt-4 grid grid-cols-4 gap-2 border-y border-surface3 py-3">
                <MacroStat value={variant.macros.kcal} label="kcal" />
                <MacroStat value={variant.macros.prot} label="prot" />
                <MacroStat value={variant.macros.carbs} label="carbos" />
                <MacroStat value={variant.macros.fat} label="grasa" />
              </dl>

              {variant.supl && <p className="mt-3 text-[14px] font-semibold text-accent">{variant.supl}</p>}
              {variant.tip && (
                <p className="mt-3 flex gap-2.5 text-[14px] leading-relaxed text-text">
                  <Icon name="spark" className="mt-0.5 size-[18px] text-accent" />
                  {variant.tip}
                </p>
              )}
            </div>

            {variant.steps && variant.steps.length > 0 && (
              <div>
                <h4 className="mb-3 text-[15px] font-bold">Cómo prepararlo</h4>
                <ol className="flex flex-col gap-3">
                  {variant.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="num flex size-6 shrink-0 items-center justify-center rounded-full bg-surface3 text-[14px]">
                        {i + 1}
                      </span>
                      <span className="text-[15px] leading-relaxed text-sub">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </Collapse>
    </div>
  );
}

function MacroStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-[13px] text-sub">{label}</dt>
      <dd className="num text-[22px] leading-tight">{value}</dd>
    </div>
  );
}
