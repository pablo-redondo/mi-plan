import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { parseShoppingPlan, useShoppingPlan } from './useShoppingPlan';

beforeEach(() => localStorage.clear());

describe('useShoppingPlan', () => {
  it('starts on the current shift and remembers changes', () => {
    const first = renderHook(() => useShoppingPlan('n'));
    expect(first.result.current[0]).toEqual({ shift: 'n', days: 7, choice: {}, inBasket: {} });
    act(() => first.result.current[1]({ days: 4, choice: { a: 2 } }));

    const second = renderHook(() => useShoppingPlan('t'));
    expect(second.result.current[0]).toEqual({ shift: 'n', days: 4, choice: { a: 2 }, inBasket: {} });
  });
});

describe('parseShoppingPlan', () => {
  it('rejects anything that is not a plan', () => {
    const ok = { shift: 't', days: 7, choice: {}, inBasket: {} };
    expect(parseShoppingPlan(JSON.stringify(ok))).toEqual(ok);
    for (const bad of [null, 'x', '[]', { ...ok, shift: 'z' }, { ...ok, days: 9 }, { ...ok, choice: { a: 5 } }]) {
      expect(parseShoppingPlan(typeof bad === 'object' && bad ? JSON.stringify(bad) : bad)).toBeNull();
    }
  });
});
