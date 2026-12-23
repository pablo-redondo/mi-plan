import { useEffect, useMemo, useRef, useState } from 'react';
import plan from '../data/plan.json';
import type { Meal, PlanData, ShiftKey } from '../types/plan';
import { GroceryBag } from '../components/art/GroceryBag';
import { Icon } from '../components/Icon';
import { Panel, SplitLayout } from '../components/Panel';
import { SectionLabel } from '../components/SectionLabel';
import { ShiftTabs } from '../components/ShiftTabs';
import { aggregateIngredients, formatQty, packageFor } from '../lib/shoppingList';

const data = plan as unknown as PlanData;

const HOW_IT_WORKS = [
  'Marca el turno de esta semana y cuántos días dura.',
  'Elige un plato para cada comida del día.',
  'Te sale la lista en envases de súper, lista para ir tachando.',
];

// variantChoice[mealId] = index of the chosen variant (0/1/2), or null = not decided yet
type VariantChoice = Record<string, number | null>;

export function Compra() {
  const [shift, setShift] = useState<ShiftKey | null>(null);
  const [days, setDays] = useState(7);
  const [choice, setChoice] = useState<VariantChoice>({});
  const [showList, setShowList] = useState(false);

  const meals = useMemo(() => (shift ? data.shifts[shift].meals : []), [shift]);

  function selectShift(key: ShiftKey) {
    setShift(key);
    setChoice({});
    setShowList(false);
  }

  function changeDays(next: number) {
    setDays(Math.min(7, Math.max(1, next)));
    setShowList(false);
  }

  function pickVariant(mealId: string, idx: number) {
    setChoice((prev) => ({ ...prev, [mealId]: idx }));
    setShowList(false);
  }

  const missing = meals.filter((m) => choice[m.id] == null).length;

  const aggregated = useMemo(() => {
    if (!showList) return [];
    const perMealIngredients = meals
      .map((m) => {
        const idx = choice[m.id];
        if (idx == null) return null;
        return m.variants[idx].ingredients;
      })
      .filter((x): x is NonNullable<typeof x> => x != null);

    // repeat each meal's ingredient list once per day selected
    const repeated = Array.from({ length: days }).flatMap(() => perMealIngredients);
    return aggregateIngredients(repeated);
  }, [showList, meals, choice, days]);

  return (
    <SplitLayout
      aside={
        <Panel className="@container p-3">
          <div className="relative h-[46cqw]">
            <h1 className="display relative max-w-[8ch] px-2 pt-2 text-[8.8cqw]">La compra de la semana</h1>
            <GroceryBag className="absolute -right-1 bottom-0 h-[47cqw]" />
          </div>
          <div className="relative border-t-[6px] border-onpanel pt-4">
            <p className="mb-2 px-2 text-[15px] font-bold">¿Qué turno te toca?</p>
            <ShiftTabs value={shift} onChange={selectShift} />
            <div className="mt-4 flex items-center justify-between gap-3 px-2 pb-1">
              <span className="text-[15px] leading-snug font-bold">Días en este turno esta semana</span>
              <div className="flex shrink-0 items-center gap-1">
                <StepButton icon="minus" label="Un día menos" disabled={days <= 1} onClick={() => changeDays(days - 1)} />
                <output className="num w-10 text-center text-[34px] leading-none">{days}</output>
                <StepButton icon="plus" label="Un día más" disabled={days >= 7} onClick={() => changeDays(days + 1)} />
              </div>
            </div>
          </div>
        </Panel>
      }
    >
      {!shift && (
        <div>
          <SectionLabel>Cómo funciona</SectionLabel>
          <ol className="flex flex-col gap-3 text-[16px] leading-relaxed text-sub">
            {HOW_IT_WORKS.map((step, i) => (
              <li key={i} className="flex items-start gap-4 rounded-card bg-surface p-4">
                <span className="display w-8 shrink-0 text-center text-[34px] leading-[0.9] text-accent">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      )}

      {shift && (
        <>
          <SectionLabel>Elige qué vas a cocinar</SectionLabel>
          <div className="stagger-in" key={shift}>
            {meals.map((meal) => (
              <MealVariantPicker
                key={meal.id}
                meal={meal}
                selected={choice[meal.id] ?? null}
                onPick={(idx) => pickVariant(meal.id, idx)}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={missing > 0}
            onClick={() => setShowList(true)}
            className="mt-2 flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full bg-accent px-5 text-[17px] font-bold text-ink transition-[transform,background-color,color] active:scale-[0.98] disabled:bg-surface2 disabled:text-sub"
          >
            {missing > 0 ? (
              `Te ${missing === 1 ? 'falta 1 comida' : `faltan ${missing} comidas`} por elegir`
            ) : (
              <>
                <Icon name="basket" className="size-[22px]" />
                Generar lista de la compra
              </>
            )}
          </button>
        </>
      )}

      {showList && <ShoppingList aggregated={aggregated} days={days} />}
    </SplitLayout>
  );
}

function StepButton({
  icon,
  label,
  disabled,
  onClick,
}: {
  icon: 'plus' | 'minus';
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-full bg-onpanel text-panel transition-transform active:scale-90 disabled:opacity-30"
    >
      <Icon name={icon} className="size-5" />
    </button>
  );
}

function MealVariantPicker({
  meal,
  selected,
  onPick,
}: {
  meal: Meal;
  selected: number | null;
  onPick: (idx: number) => void;
}) {
  return (
    <section aria-label={meal.name} className="@container mb-3 rounded-card bg-surface p-3">
      <h3 className="mb-2.5 px-1.5 pt-1 text-[17px] font-bold">{meal.name}</h3>
      <div className="grid gap-1.5 @xl:grid-cols-3">
        {meal.variants.map((v, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={selected === i}
            onClick={() => onPick(i)}
            className={`flex min-h-[52px] items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-[15px] leading-snug font-semibold transition-colors ${
              selected === i ? 'bg-accent text-ink' : 'bg-surface2 text-text hover:bg-surface3'
            }`}
          >
            <span
              className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
                selected === i ? 'bg-ink text-accent' : 'border-2 border-sub2'
              }`}
            >
              {selected === i && <Icon name="check" className="size-3.5" />}
            </span>
            {v.title}
          </button>
        ))}
      </div>
    </section>
  );
}

/** The list as a till receipt; tap an item to cross it off in the supermarket. */
function ShoppingList({ aggregated, days }: { aggregated: ReturnType<typeof aggregateIngredients>; days: number }) {
  const [inBasket, setInBasket] = useState<Record<string, boolean>>({});
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ref.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  }, []);

  if (aggregated.length === 0) {
    return (
      <div className="mt-4 rounded-card bg-surface px-6 py-10 text-center text-[15px] text-sub">
        Ninguna de las comidas elegidas necesita ingredientes para comprar.
      </div>
    );
  }

  const groups = new Map<string, typeof aggregated>();
  for (const ing of aggregated) {
    const list = groups.get(ing.category) ?? [];
    list.push(ing);
    groups.set(ing.category, list);
  }
  const doneCount = aggregated.filter((ing) => inBasket[ingredientKey(ing)]).length;

  return (
    <div ref={ref} className="receipt @container mt-8 scroll-mt-3 rounded-t-card bg-paper px-5 pt-6 text-ink">
      <div className="flex items-end justify-between gap-4 border-b-2 border-dashed border-ink/30 pb-4">
        <h2 className="display text-[26px]">Lista de la compra</h2>
        <div className="shrink-0 text-right text-[14px] leading-snug">
          <div>{`${days} ${days === 1 ? 'día' : 'días'}`}</div>
          <div className="num text-[17px]">
            {doneCount}/{aggregated.length}
          </div>
        </div>
      </div>
      <div className="gap-x-10 @2xl:columns-2">
        {[...groups.entries()].map(([category, items]) => (
          <section key={category} className="break-inside-avoid pt-5">
            <h3 className="mb-1 text-[16px] font-extrabold">{category}</h3>
            {items.map((ing) => {
              const key = ingredientKey(ing);
              const pkg = packageFor(ing);
              const done = inBasket[key] ?? false;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={done}
                  onClick={() => setInBasket((prev) => ({ ...prev, [key]: !prev[key] }))}
                  className="flex min-h-[50px] w-full items-center gap-3 border-b border-ink/12 py-2 text-left text-[16px] -outline-offset-2 outline-ink"
                >
                  <span
                    className={`flex size-6 shrink-0 items-center justify-center rounded-md border-2 border-ink ${done ? 'bg-ink text-paper' : ''}`}
                  >
                    {done && <Icon name="check" className="size-4" />}
                  </span>
                  <span className={`min-w-0 flex-1 leading-snug ${done ? 'text-ink/60 line-through' : ''}`}>{ing.name}</span>
                  <span className={`num shrink-0 text-right text-[17px] leading-tight ${done ? 'text-ink/60' : ''}`}>
                    {pkg ? (
                      <>
                        {pkg.count} {pkg.label}
                        <span className="block text-[14px] font-medium text-ink/70">≈{pkg.raw}</span>
                      </>
                    ) : (
                      formatQty(ing)
                    )}
                  </span>
                </button>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
}

const ingredientKey = (ing: { name: string; unit: string }) => `${ing.name}__${ing.unit}`;
