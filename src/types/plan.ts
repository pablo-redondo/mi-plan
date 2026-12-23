export interface Macro {
  label: string;
  val: string;
  unit: string;
  accent: boolean;
}

export interface CyclePhase {
  label: string;
  sub: string;
  style: string;
}

export type IngredientUnit = 'g' | 'ml' | 'ud' | 'cacito' | 'diente' | 'lata' | 'bote';

export interface Ingredient {
  name: string;
  qty: number;
  unit: IngredientUnit;
}

export interface Variant {
  title: string;
  desc: string;
  macros: { prot: string; carbs: string; fat: string; kcal: string };
  supl: string | null;
  tip: string | null;
  steps: string[] | null;
  ingredients: Ingredient[];
}

export interface Meal {
  id: string;
  time: string;
  name: string;
  numStyle: string;
  variants: Variant[];
}

export interface FreeRow {
  icon: string;
  iconStyle: string;
  html: string;
}

export interface FreeBlock {
  tag: string;
  title: string;
  icon: string;
  iconStyle: string;
  rows: FreeRow[];
}

/** Fixed points of the day drawn on the 24h dial, as "HH:MM". */
export interface ShiftClock {
  work: { start: string; end: string } | null;
  gym: string;
}

export interface ShiftPlan {
  badgeStyle: string;
  badgeText: string;
  clock: ShiftClock;
  alertClass: string;
  alertText: string;
  meals: Meal[];
  freeBlocks: FreeBlock[];
}

export type ShiftKey = 't' | 'm' | 'n' | 'l';

export type ExerciseType = 'compound' | 'isolation';

export interface Exercise {
  name: string;
  clave: boolean;
  type: ExerciseType;
  sets: string;
  reps: string;
  note: string | null;
}

export interface GymDay {
  badge: string;
  badgeStyle: string;
  title: string;
  duration: string;
  restCompound: string;
  restIsolation: string;
  exercises: Exercise[];
}

export interface Phase {
  tag: string;
  title: string;
  desc: string;
}

export interface SupplementRow {
  key: string;
  val: string;
}

export interface Supplement {
  icon: string;
  iconStyle: string;
  name: string;
  brand: string;
  rows: SupplementRow[];
}

export interface RuleItem {
  icon: string;
  ok: boolean;
  no: boolean;
  iconStyle: string;
  html: string;
}

export interface PlanData {
  header: { sub: string; badge: string };
  macros: Macro[];
  cyclePhases: CyclePhase[];
  cycleTitle: string;
  shifts: Record<ShiftKey, ShiftPlan>;
  gym: {
    intro: string;
    schedule: { key: string; val: string; valStyle: string }[];
    days: { gA: GymDay; gB: GymDay; gC: GymDay };
    phases: Phase[];
  };
  supplements: Supplement[];
  suplRules: RuleItem[][];
  reglas: { inamovibles: RuleItem[]; progreso: RuleItem[]; tuppers: RuleItem[] };
}
