import type { Meal } from '../types/plan';
import { splitMealTime } from '../lib/clock';
import { Icon } from './Icon';

/** One meal in full: menu options, macros and how to cook it. Fills a pane or a sheet. */
export function MealDetail({
  meal,
  variantIdx,
  onVariant,
}: {
  meal: Meal;
  variantIdx: number;
  onVariant: (index: number) => void;
}) {
  const variant = meal.variants[variantIdx];
  const { hour, context } = splitMealTime(meal.time);

  return (
    <div className="@container flex min-h-0 flex-1 flex-col">
      <p className="mb-3 shrink-0 text-[14px] text-sub desk:hidden">
        <strong className="num text-[16px] text-text">{hour}</strong> · {context}
      </p>
      <div className="mb-3 grid shrink-0 desk:mt-1.5 roomy:mb-5 grid-cols-3 gap-1.5" role="group" aria-label="Opciones de menú">
        {meal.variants.map((v, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={i === variantIdx}
            onClick={() => onVariant(i)}
            className={`min-h-11 rounded-xl roomy:min-h-14 roomy:text-[15px] px-2.5 py-1.5 text-[14px] leading-tight font-semibold transition-colors @md:text-left ${
              i === variantIdx ? 'bg-accent text-ink' : 'bg-surface3 text-text hover:bg-surface3/70'
            }`}
          >
            <span className="@md:hidden">Opción {i + 1}</span>
            <span className="hidden @md:inline">{v.title}</span>
          </button>
        ))}
      </div>

      <div className="grid flex-1 gap-x-6 gap-y-5 roomy:gap-x-8 @md:grid-cols-2">
        <div className="flex flex-col">
          <h3 className="display text-[22px] text-balance desk:hidden roomy:block roomy:text-[32px]">{variant.title}</h3>
          <p className="mt-2 text-[15px] leading-normal text-sub desk:text-[14px] roomy:text-[17px]">{variant.desc}</p>
          <dl className="mt-3 grid grid-cols-4 gap-2 border-y border-surface3 py-2.5 desk:order-last desk:pt-2 desk:mt-auto desk:border-b-0 desk:pb-0 roomy:pt-5">
            <MacroStat value={variant.macros.kcal} label="kcal" />
            <MacroStat value={variant.macros.prot} label="prot" />
            <MacroStat value={variant.macros.carbs} label="carbos" />
            <MacroStat value={variant.macros.fat} label="grasa" />
          </dl>
          {variant.supl && <p className="mt-3 text-[14px] font-semibold text-accent">{variant.supl}</p>}
          {variant.tip && (
            <p className="mt-3 flex gap-2.5 text-[14px] leading-normal roomy:text-[16px]">
              <Icon name="spark" className="mt-0.5 size-[18px] text-accent" />
              {variant.tip}
            </p>
          )}
        </div>

        {variant.steps && variant.steps.length > 0 && (
          <div className="flex flex-col">
            <h4 className="mb-1.5 text-[15px] font-bold">Cómo prepararlo</h4>
            <ol className={`flex flex-col ${variant.steps.length > 1 ? 'flex-1' : ''}`}>
              {variant.steps.map((step, i) => (
                <li key={i} className="flex flex-1 items-center gap-3 border-b border-surface3 py-2 last:border-b-0 desk:py-1 roomy:py-2">
                  <span className="num flex size-6 shrink-0 items-center justify-center rounded-full bg-surface3 text-[14px]">
                    {i + 1}
                  </span>
                  <span className="text-[15px] leading-snug text-sub desk:text-[14px] roomy:text-[17px]">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}

function MacroStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-[13px] text-sub">{label}</dt>
      <dd className="num text-[21px] leading-tight desk:text-[26px] roomy:text-[38px]">{value}</dd>
    </div>
  );
}
