import { useMemo, useState } from 'react';
import plan from '../data/plan.json';
import type { Meal, PlanData, ShiftKey } from '../types/plan';
import { SectionLabel } from '../components/SectionLabel';
import { aggregateIngredients, formatQty, packageFor } from '../lib/shoppingList';

const data = plan as unknown as PlanData;

const SHIFT_TABS: { key: ShiftKey; icon: string; label: string }[] = [
  { key: 't', icon: '🌇', label: 'Tarde' },
  { key: 'm', icon: '🌅', label: 'Mañana' },
  { key: 'n', icon: '🌙', label: 'Noche' },
  { key: 'l', icon: '⚡', label: 'Libre' },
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

  function pickVariant(mealId: string, idx: number) {
    setChoice((prev) => ({ ...prev, [mealId]: idx }));
    setShowList(false);
  }

  const allChosen = meals.length > 0 && meals.every((m) => choice[m.id] != null && choice[m.id] !== undefined);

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
    <div className="p-4">
      <SectionLabel>¿Qué turno vas a hacer esta semana?</SectionLabel>
      <div className="flex gap-1.5 mb-3.5 flex-wrap">
        {SHIFT_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => selectShift(tab.key)}
            className={`flex-1 min-w-[60px] py-2.5 px-1.5 rounded border text-[11px] font-mono font-semibold text-center transition-colors ${
              shift === tab.key ? 'border-accent bg-accent-dim text-accent' : 'border-border bg-surface2 text-sub'
            }`}
          >
            <span className="block text-base mb-0.5 grayscale">{tab.icon}</span>
            {tab.label.toUpperCase()}
          </button>
        ))}
      </div>

      {shift && (
        <>
          <div className="flex items-center justify-between bg-surface2 border border-border rounded-md px-3.5 py-3 mb-4">
            <label htmlFor="days-input" className="text-[13px] text-sub">
              Días en este turno esta semana
            </label>
            <input
              id="days-input"
              type="number"
              inputMode="numeric"
              min={1}
              max={7}
              value={days}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10);
                setDays(Number.isNaN(v) ? 1 : Math.min(7, Math.max(1, v)));
                setShowList(false);
              }}
              className="w-16 bg-surface border border-border rounded px-2 py-1 text-center font-mono font-bold text-text focus-visible:outline-2 focus-visible:outline-accent"
            />
          </div>

          <SectionLabel>Elige qué vas a cocinar en cada comida</SectionLabel>
          {meals.map((meal) => (
            <MealVariantPicker
              key={meal.id}
              meal={meal}
              selected={choice[meal.id] ?? null}
              onPick={(idx) => pickVariant(meal.id, idx)}
            />
          ))}

          <button
            disabled={!allChosen}
            onClick={() => setShowList(true)}
            className="w-full mt-2 py-3.5 rounded-[10px] bg-accent text-black text-sm font-bold tracking-wide disabled:opacity-30 disabled:cursor-not-allowed"
          >
            🛒 Generar lista de la compra
          </button>
          {!allChosen && (
            <div className="text-xs text-sub mt-2 text-center">Elige una opción para cada comida primero.</div>
          )}
        </>
      )}

      {showList && (
        <ShoppingList aggregated={aggregated} days={days} />
      )}
    </div>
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
    <div className="bg-surface border border-border rounded-md p-3.5 mb-2">
      <div className="text-[13px] font-semibold text-text mb-2">{meal.name}</div>
      <div className="flex gap-1.5">
        {meal.variants.map((v, i) => (
          <button
            key={i}
            onClick={() => onPick(i)}
            className={`flex-1 min-w-0 py-2 px-1.5 rounded border text-[11px] font-mono font-semibold text-center transition-colors ${
              selected === i ? 'bg-accent-dim text-accent border-accent/25' : 'bg-surface2 text-sub border-border'
            }`}
          >
            <span className="block">Op. {i + 1}</span>
            <span className="font-normal text-[10px] block mt-0.5 truncate">{v.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ShoppingList({
  aggregated,
  days,
}: {
  aggregated: ReturnType<typeof aggregateIngredients>;
  days: number;
}) {
  if (aggregated.length === 0) {
    return (
      <div className="text-center py-8 px-4 text-sub text-[13px] mt-2">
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

  return (
    <div className="mt-2">
      <SectionLabel>{`Lista de la compra · ${days} ${days === 1 ? 'día' : 'días'}`}</SectionLabel>
      {[...groups.entries()].map(([category, items]) => (
        <div key={category} className="bg-surface border border-border rounded-md mb-2 overflow-hidden">
          <div className="px-3.5 py-2 bg-surface2 border-b border-border text-[11px] font-mono font-semibold text-sub uppercase tracking-wide">
            {category}
          </div>
          {items.map((ing, i) => {
            const pkg = packageFor(ing);
            return (
              <div
                key={i}
                className="flex items-center justify-between px-3.5 py-2.5 border-b border-border last:border-b-0 text-[13px]"
              >
                <span className="text-text">{ing.name}</span>
                {pkg ? (
                  <span className="text-right">
                    <span className="block font-mono font-semibold text-accent tabular-nums">
                      {pkg.count} {pkg.label}
                    </span>
                    <span className="block text-[10px] text-sub tabular-nums">≈{pkg.raw}</span>
                  </span>
                ) : (
                  <span className="font-mono font-semibold text-accent tabular-nums">{formatQty(ing)}</span>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
