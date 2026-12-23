import { useState } from 'react';
import type { ShiftKey } from '../types/plan';
import { SHIFTS } from '../lib/shifts';

const STORAGE_KEY = 'mi_plan_compra';

export type ShoppingPlan = {
  shift: ShiftKey;
  days: number;
  /** Index of the dish chosen for each meal; missing = not decided yet. */
  choice: Record<string, number | undefined>;
  /** Products already crossed off the list. */
  inBasket: Record<string, boolean>;
};

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** The plan saved in this browser, or null if there's none or it can't be trusted. */
export function parseShoppingPlan(raw: string | null): ShoppingPlan | null {
  try {
    const v: unknown = JSON.parse(raw ?? 'null');
    if (!isRecord(v) || !isRecord(v.choice) || !isRecord(v.inBasket)) return null;
    if (!SHIFTS.some((s) => s.key === v.shift)) return null;
    if (!Number.isInteger(v.days) || Number(v.days) < 1 || Number(v.days) > 7) return null;
    if (!Object.values(v.choice).every((i) => i === 0 || i === 1 || i === 2)) return null;
    return v as ShoppingPlan;
  } catch {
    return null;
  }
}

function read(): ShoppingPlan | null {
  try {
    return parseShoppingPlan(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

/**
 * This week's shopping, remembered between visits: phones drop the app from
 * memory halfway round the supermarket. A new plan starts on `currentShift`.
 */
export function useShoppingPlan(currentShift: ShiftKey) {
  const [plan, setPlan] = useState<ShoppingPlan>(
    () => read() ?? { shift: currentShift, days: 7, choice: {}, inBasket: {} },
  );

  function update(patch: Partial<ShoppingPlan>) {
    const next = { ...plan, ...patch };
    setPlan(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage disabled: the plan just won't survive a reload.
    }
  }

  return [plan, update] as const;
}
