import { useMemo, useState } from 'react';
import plan from '../data/plan.json';
import type { Meal, PlanData, ShiftKey } from '../types/plan';
import { GroceryBag } from '../components/art/GroceryBag';
import { Icon } from '../components/Icon';
import { Panel } from '../components/Panel';
import { Sheet } from '../components/Sheet';
import { ShiftTabs } from '../components/ShiftTabs';
import { useIsDesk } from '../hooks/useMediaQuery';
import { useShift } from '../hooks/useShift';
import { useShoppingPlan, type ShoppingPlan } from '../hooks/useShoppingPlan';
import { aggregateIngredients, formatQty, packageFor } from '../lib/shoppingList';

const data = plan as unknown as PlanData;

export function Compra() {
  // Starts on the current shift, but next week's shopping may be for another one.
  const [currentShift] = useShift();
  const [{ shift, days, choice, inBasket }, updatePlan] = useShoppingPlan(currentShift);
  const [showList, setShowList] = useState(false);
  const [picking, setPicking] = useState<number | null>(null);
  const isDesk = useIsDesk();

  const { meals } = data.shifts[shift];
  const missing = meals.filter((m) => choice[m.id] === undefined).length;

  const aggregated = useMemo(() => {
    const perMeal = meals.flatMap((m) => {
      const idx = choice[m.id];
      return idx === undefined ? [] : [m.variants[idx].ingredients];
    });
    // repeat each meal's ingredient list once per day selected
    return aggregateIngredients(Array.from({ length: days }).flatMap(() => perMeal));
  }, [meals, choice, days]);

  /** Any change to the plan makes the list, and what was ticked on it, out of date. */
  function changePlan(patch: Partial<ShoppingPlan>) {
    setShowList(false);
    updatePlan({ ...patch, inBasket: {} });
  }

  function selectShift(key: ShiftKey) {
    changePlan({ shift: key, choice: {} });
  }

  function changeDays(next: number) {
    changePlan({ days: Math.min(7, Math.max(1, next)) });
  }

  function pickVariant(mealId: string, idx: number) {
    changePlan({ choice: { ...choice, [mealId]: idx } });
  }

  /** Decides for you, keeping whatever was already chosen. */
  function fillMissing() {
    const random = meals.map((m) => [m.id, choice[m.id] ?? Math.floor(Math.random() * m.variants.length)]);
    changePlan({ choice: Object.fromEntries(random) });
  }

  /** In the sheet, choosing a dish moves on to the next meal still undecided. */
  function pickAndAdvance(index: number, idx: number) {
    pickVariant(meals[index].id, idx);
    const pending = meals.findIndex((m, i) => i !== index && choice[m.id] === undefined);
    setPicking(pending === -1 ? null : pending);
  }

  const list = (
    <ShoppingList
      aggregated={aggregated}
      days={days}
      inBasket={inBasket}
      onToggle={(key) => updatePlan({ inBasket: { ...inBasket, [key]: !inBasket[key] } })}
    />
  );
  const listOnDesk = isDesk && showList;

  return (
    <div className="flex h-full flex-col gap-2.5 land:grid land:grid-cols-2 land:gap-3 desk:grid desk:grid-cols-[clamp(320px,72dvh,38%)_minmax(0,1fr)] desk:gap-4">
      <Panel className="@container flex min-h-[236px] short:min-h-[208px] shrink-0 flex-col p-2.5 tab:flex-1 desk:p-3">
        <div className="relative min-h-[72px] flex-1 desk:flex desk:min-h-0 desk:flex-col">
          <h1 className="display relative max-w-[12ch] px-2 pt-2 text-[24px] short:text-[20px] @sm:text-[26px] desk:max-w-none desk:shrink-0 desk:text-[clamp(28px,11cqw,60px)]">
            La compra de la semana
          </h1>
          <GroceryBag className="absolute right-0 bottom-0 h-full max-h-[340px] max-w-[52%] desk:static desk:mx-auto desk:mt-4 desk:h-auto desk:max-h-none desk:min-h-0 desk:w-full desk:max-w-[92%] desk:flex-1" />
        </div>
        <div className="relative shrink-0 border-t-[6px] border-onpanel pt-2.5">
          <ShiftTabs value={shift} onChange={selectShift} />
          <div className="mt-2 flex items-center justify-between gap-3 px-2">
            <span className="text-[15px] leading-snug font-bold">Días en este turno</span>
            <div className="flex shrink-0 items-center gap-1">
              <StepButton icon="minus" label="Un día menos" disabled={days <= 1} onClick={() => changeDays(days - 1)} />
              <output className="num w-10 text-center text-[32px] leading-none">{days}</output>
              <StepButton icon="plus" label="Un día más" disabled={days >= 7} onClick={() => changeDays(days + 1)} />
            </div>
          </div>
        </div>
      </Panel>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5 desk:gap-3">
        {listOnDesk ? (
          <div className="min-h-0 flex-1">{list}</div>
        ) : (
          <div key={shift} className="stagger-in flex min-h-0 flex-1 flex-col gap-2 desk:gap-3">
            {meals.map((meal, i) =>
              isDesk ? (
                <MealRow
                  key={meal.id}
                  meal={meal}
                  selected={choice[meal.id]}
                  onPick={(idx) => pickVariant(meal.id, idx)}
                />
              ) : (
                <MealSummary key={meal.id} meal={meal} selected={choice[meal.id]} onOpen={() => setPicking(i)} />
              ),
            )}
          </div>
        )}

        <button
          type="button"
          onClick={missing > 0 ? fillMissing : () => setShowList(!listOnDesk)}
          className={`flex min-h-[52px] shrink-0 items-center justify-center gap-2.5 rounded-full px-5 text-[16px] font-bold transition-[transform,background-color,color] active:scale-[0.98] ${
            listOnDesk || missing > 0 ? 'bg-surface2 text-text hover:bg-surface3' : 'bg-accent text-ink'
          }`}
        >
          {missing > 0 ? (
            <>
              <Icon name="spark" className="size-5 text-accent" />
              {missing === 1 ? 'Elegir por mí la que falta' : `Elegir por mí las ${missing} que faltan`}
            </>
          ) : listOnDesk ? (
            'Cambiar platos'
          ) : (
            <>
              <Icon name="basket" className="size-[22px]" />
              Ver lista de la compra
            </>
          )}
        </button>
      </div>

      {!isDesk && picking !== null && (
        <Sheet title={meals[picking].name} onClose={() => setPicking(null)}>
          <div className="flex flex-col gap-2">
            {meals[picking].variants.map((v, idx) => (
              <VariantButton
                key={idx}
                title={v.title}
                detail={`${v.macros.kcal} kcal · ${v.macros.prot} de proteína`}
                selected={choice[meals[picking].id] === idx}
                onClick={() => pickAndAdvance(picking, idx)}
              />
            ))}
          </div>
        </Sheet>
      )}
      {!isDesk && showList && (
        <Sheet title="La compra" onClose={() => setShowList(false)}>
          {list}
        </Sheet>
      )}
    </div>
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

/** Desktop: the meal and its three dishes in one line. */
function MealRow({
  meal,
  selected,
  onPick,
}: {
  meal: Meal;
  selected: number | undefined;
  onPick: (idx: number) => void;
}) {
  return (
    <section
      aria-label={meal.name}
      className="grid min-h-[68px] flex-1 grid-cols-[minmax(96px,1fr)_minmax(0,6fr)] items-stretch gap-2 rounded-card bg-surface p-2 pl-4"
    >
      <h2 className="self-center text-[15px] leading-tight font-bold">{meal.name}</h2>
      <div className="grid grid-cols-3 gap-2">
        {meal.variants.map((v, i) => (
          <VariantButton key={i} title={v.title} selected={selected === i} onClick={() => onPick(i)} />
        ))}
      </div>
    </section>
  );
}

/** Small screens: the meal and what's been chosen for it; the dishes open in a sheet. */
function MealSummary({ meal, selected, onOpen }: { meal: Meal; selected: number | undefined; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-[50px] flex-1 short:min-h-[46px] items-center gap-3 rounded-2xl bg-surface px-4 py-1 text-left hover:bg-surface2"
    >
      <Tick on={selected !== undefined} />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-tight font-bold">{meal.name}</span>
        <span className={`block truncate text-[14px] leading-snug ${selected === undefined ? 'text-sub' : 'text-accent'}`}>
          {selected === undefined ? 'Elige un plato' : meal.variants[selected].title}
        </span>
      </span>
      <Icon name="chevron" className="size-5 -rotate-90 text-sub" />
    </button>
  );
}

function Tick({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-6 shrink-0 items-center justify-center rounded-full ${on ? 'bg-accent text-ink' : 'border-2 border-sub2'}`}
    >
      {on && <Icon name="check" className="size-3.5" />}
    </span>
  );
}

function VariantButton({
  title,
  detail,
  selected,
  onClick,
}: {
  title: string;
  detail?: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex min-h-[52px] min-w-0 items-center rounded-2xl px-3.5 py-1.5 text-left text-[15px] leading-tight font-semibold transition-colors desk:rounded-xl roomy:text-[17px] ${
        selected ? 'bg-accent text-ink' : 'bg-surface2 text-text hover:bg-surface3'
      }`}
    >
      <span>
        {title}
        {detail && <span className={`mt-1 block text-[14px] font-medium ${selected ? '' : 'text-sub'}`}>{detail}</span>}
      </span>
    </button>
  );
}

/** The list as a till receipt; tap an item to cross it off in the supermarket. */
function ShoppingList({
  aggregated,
  days,
  inBasket,
  onToggle,
}: {
  aggregated: ReturnType<typeof aggregateIngredients>;
  days: number;
  inBasket: Record<string, boolean>;
  onToggle: (key: string) => void;
}) {
  if (aggregated.length === 0) {
    return (
      <div className="rounded-card bg-surface px-6 py-10 text-center text-[15px] text-sub">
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
    <div className="receipt @container scroller flex max-h-full flex-col overflow-y-auto rounded-t-card bg-paper px-5 pt-5 text-ink">
      <div className="flex items-end justify-between gap-4 border-b-2 border-dashed border-ink/30 pb-3">
        <h2 className="display text-[24px]">Lista de la compra</h2>
        <div className="shrink-0 text-right text-[14px] leading-snug">
          <div>{`${days} ${days === 1 ? 'día' : 'días'}`}</div>
          <div className="num text-[17px]">
            {doneCount}/{aggregated.length}
          </div>
        </div>
      </div>
      <div className="gap-x-8 @xl:columns-2 @4xl:columns-3">
        {[...groups.entries()].map(([category, items]) => (
          <section key={category} className="break-inside-avoid pt-3">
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
                  onClick={() => onToggle(key)}
                  className="flex min-h-11 w-full items-center gap-3 border-b border-ink/12 py-1 text-left text-[15px] -outline-offset-2 outline-ink"
                >
                  <span
                    className={`flex size-6 shrink-0 items-center justify-center rounded-md border-2 border-ink ${done ? 'bg-ink text-paper' : ''}`}
                  >
                    {done && <Icon name="check" className="size-4" />}
                  </span>
                  <span className={`min-w-0 flex-1 leading-snug ${done ? 'text-ink/60 line-through' : ''}`}>{ing.name}</span>
                  <span className={`num shrink-0 text-right text-[16px] leading-tight ${done ? 'text-ink/60' : ''}`}>
                    {pkg ? (
                      <>
                        {pkg.count} {pkg.label}
                        <span className="block text-[13px] font-medium text-ink/70">≈{pkg.raw}</span>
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
