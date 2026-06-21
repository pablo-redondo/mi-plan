import { describe, expect, it } from 'vitest';
import { aggregateIngredients, categoryFor, formatQty, packageFor } from './shoppingList';
import type { Ingredient } from '../types/plan';

describe('aggregateIngredients', () => {
  it('sums quantities for the same ingredient+unit across meals', () => {
    const result = aggregateIngredients([
      [{ name: 'Pechuga de pollo', qty: 200, unit: 'g' }],
      [{ name: 'Pechuga de pollo', qty: 150, unit: 'g' }],
    ]);
    expect(result).toEqual([
      { name: 'Pechuga de pollo', qty: 350, unit: 'g', category: 'Carne, pescado y huevos' },
    ]);
  });

  it('keeps different units of the same ingredient separate', () => {
    const result = aggregateIngredients([
      [{ name: 'Leche semidesnatada', qty: 200, unit: 'ml' }],
      [{ name: 'Leche semidesnatada', qty: 5, unit: 'ud' }],
    ]);
    expect(result).toHaveLength(2);
  });

  it('rounds grams/ml to the nearest 5 and sorts by category then name', () => {
    const result = aggregateIngredients([
      [
        { name: 'Plátano', qty: 1, unit: 'ud' },
        { name: 'Arroz (en seco)', qty: 103, unit: 'g' },
      ],
    ]);
    expect(result.map((r) => r.name)).toEqual(['Arroz (en seco)', 'Plátano']);
    expect(result[0].qty).toBe(105);
  });
});

describe('categoryFor', () => {
  it.each([
    ['Pechuga de pollo', 'Carne, pescado y huevos'],
    ['Skyr natural', 'Lácteos'],
    ['Arroz (en seco)', 'Carbohidratos'],
    ['Plátano', 'Verdura y fruta'],
    ['AOVE', 'Despensa y suplementos'],
    ['Algo random', 'Otros'],
  ])('categorizes %s as %s', (name, expected) => {
    expect(categoryFor(name)).toBe(expected);
  });
});

describe('formatQty', () => {
  it('formats each unit with its Spanish suffix', () => {
    expect(formatQty({ name: 'x', qty: 250, unit: 'g' })).toBe('250g');
    expect(formatQty({ name: 'x', qty: 200, unit: 'ml' })).toBe('200ml');
    expect(formatQty({ name: 'x', qty: 1, unit: 'lata' })).toBe('1 lata');
    expect(formatQty({ name: 'x', qty: 2, unit: 'lata' })).toBe('2 latas');
    expect(formatQty({ name: 'x', qty: 1, unit: 'ud' })).toBe('1 ud');
  });
});

describe('packageFor', () => {
  it('returns package count + plural label for known products', () => {
    const ing: Ingredient = { name: 'Queso cottage', qty: 1400, unit: 'g' };
    expect(packageFor(ing)).toEqual({ count: 6, label: 'tarrinas', raw: '1400g' });
  });

  it('uses singular label for exactly one package', () => {
    const ing: Ingredient = { name: 'Queso cottage', qty: 200, unit: 'g' };
    expect(packageFor(ing)).toEqual({ count: 1, label: 'tarrina', raw: '200g' });
  });

  it('returns null for products without a known package size', () => {
    expect(packageFor({ name: 'Pechuga de pollo', qty: 1000, unit: 'g' })).toBeNull();
  });
});
