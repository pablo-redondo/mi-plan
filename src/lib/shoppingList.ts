import type { Ingredient, IngredientUnit } from '../types/plan';

const CATEGORY_MAP: { test: RegExp; category: string }[] = [
  { test: /pollo|ternera|pavo|salmón|merluza|atún|huevo|claras/i, category: 'Carne, pescado y huevos' },
  { test: /skyr|cottage|leche|queso/i, category: 'Lácteos' },
  { test: /arroz|avena|quinoa|pasta|pan|tortita|cracker|boniato|patata|lenteja/i, category: 'Carbohidratos' },
  { test: /brócoli|espinaca|judía|verdura|pimiento|tomate|pepino|lechuga|ajo|aguacate|plátano|manzana|fruto/i, category: 'Verdura y fruta' },
  { test: /mantequilla de cacahuete|almendra|nuez|nueces|muesli|miel|aove|aceite|soja|isolate/i, category: 'Despensa y suplementos' },
];

export function categoryFor(name: string): string {
  return CATEGORY_MAP.find((c) => c.test.test(name))?.category ?? 'Otros';
}

export interface AggregatedIngredient extends Ingredient {
  category: string;
}

/** Sums ingredients across the week's selected variants, keyed by name+unit. */
export function aggregateIngredients(allIngredients: Ingredient[][]): AggregatedIngredient[] {
  const totals = new Map<string, Ingredient>();
  for (const list of allIngredients) {
    for (const ing of list) {
      const key = `${ing.name}__${ing.unit}`;
      const existing = totals.get(key);
      if (existing) existing.qty += ing.qty;
      else totals.set(key, { ...ing });
    }
  }

  return [...totals.values()]
    .map((ing) => ({ ...ing, qty: roundQty(ing.qty, ing.unit), category: categoryFor(ing.name) }))
    .sort((a, b) => {
      const catDiff = a.category.localeCompare(b.category);
      if (catDiff !== 0) return catDiff;
      return a.name.localeCompare(b.name, 'es');
    });
}

function roundQty(qty: number, unit: IngredientUnit): number {
  if (unit === 'g') return Math.round(qty / 5) * 5;
  if (unit === 'ml') return Math.round(qty / 5) * 5;
  if (unit === 'ud') return Math.ceil(qty * 2) / 2; // keep halves (e.g. half avocado)
  return Math.ceil(qty);
}

export function formatQty(ing: Ingredient): string {
  if (ing.unit === 'g') return `${ing.qty}g`;
  if (ing.unit === 'ml') return `${ing.qty}ml`;
  if (ing.unit === 'cacito') return `${ing.qty} cacito${ing.qty === 1 ? '' : 's'}`;
  if (ing.unit === 'diente') return `${ing.qty} diente${ing.qty === 1 ? '' : 's'}`;
  if (ing.unit === 'lata') return `${ing.qty} lata${ing.qty === 1 ? '' : 's'}`;
  if (ing.unit === 'bote') return `${ing.qty} bote${ing.qty === 1 ? '' : 's'}`;
  return `${ing.qty} ud`;
}
