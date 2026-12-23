import { useCallback, useState } from 'react';
import type { ShiftKey } from '../types/plan';

const STORAGE_KEY = 'mi_plan_shift';
const KEYS: ShiftKey[] = ['t', 'm', 'n', 'l'];

function readShift(): ShiftKey {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) as ShiftKey | null;
    return raw && KEYS.includes(raw) ? raw : 't';
  } catch {
    return 't';
  }
}

/** The shift being worked, remembered between visits so "next meal" is right on open. */
export function useShift(): [ShiftKey, (shift: ShiftKey) => void] {
  const [shift, setShift] = useState<ShiftKey>(readShift);

  const update = useCallback((next: ShiftKey) => {
    setShift(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage disabled: the choice just won't survive a reload.
    }
  }, []);

  return [shift, update];
}
