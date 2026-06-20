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

/**
 * Real-world package sizes for products that aren't bought loose by weight.
 * Sizes follow common Mercadona/Hacendado formats — adjust here if your
 * usual brand/size differs.
 */
const PACKAGE_MAP: Record<string, { size: number; label: string; labelPlural: string }> = {
  'Queso cottage': { size: 250, label: 'tarrina', labelPlural: 'tarrinas' },
  'Skyr natural': { size: 450, label: 'tarrina', labelPlural: 'tarrinas' },
  'Leche semidesnatada': { size: 1000, label: 'cartón', labelPlural: 'cartones' },
  'Leche desnatada': { size: 1000, label: 'cartón', labelPlural: 'cartones' },
  Huevos: { size: 12, label: 'docena', labelPlural: 'docenas' },
  'Claras de huevo': { size: 500, label: 'botella', labelPlural: 'botellas' },
  AOVE: { size: 1000, label: 'botella', labelPlural: 'botellas' },
  'Mantequilla de cacahuete': { size: 350, label: 'bote', labelPlural: 'botes' },
  Nueces: { size: 200, label: 'bolsa', labelPlural: 'bolsas' },
  Almendras: { size: 200, label: 'bolsa', labelPlural: 'bolsas' },
  Miel: { size: 500, label: 'bote', labelPlural: 'botes' },
  'Salsa de soja': { size: 150, label: 'botella', labelPlural: 'botellas' },
  'Salsa de tomate natural': { size: 390, label: 'bote', labelPlural: 'botes' },
  'Pan integral (rebanada)': { size: 20, label: 'paquete', labelPlural: 'paquetes' },
  'Crackers de arroz': { size: 12, label: 'paquete', labelPlural: 'paquetes' },
  'Tortitas de arroz': { size: 12, label: 'paquete', labelPlural: 'paquetes' },
  'Muesli sin azúcar': { size: 500, label: 'bolsa', labelPlural: 'bolsas' },
  'Harina de avena': { size: 1000, label: 'bolsa', labelPlural: 'bolsas' },
  'Arroz (en seco)': { size: 1000, label: 'bolsa', labelPlural: 'bolsas' },
  'Pasta integral (en seco)': { size: 500, label: 'bolsa', labelPlural: 'bolsas' },
  'Quinoa (en seco)': { size: 500, label: 'bolsa', labelPlural: 'bolsas' },
  'Frutos rojos': { size: 300, label: 'bolsa', labelPlural: 'bolsas' },
};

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

/** For products with a known package size, how many to buy + the raw amount needed. */
export function packageFor(ing: Ingredient): { count: number; label: string; raw: string } | null {
  const pkg = PACKAGE_MAP[ing.name];
  if (!pkg || (ing.unit !== 'g' && ing.unit !== 'ml' && ing.unit !== 'ud')) return null;
  const count = Math.ceil(ing.qty / pkg.size);
  return {
    count,
    label: count === 1 ? pkg.label : pkg.labelPlural,
    raw: formatQty(ing),
  };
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
