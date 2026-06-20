// One-off content update: applies the corrected macro targets and meal
// rebalancing (turno Tarde lowered ~975->~700 kcal main meal, Mañana raised
// to close a ~580 kcal gap, Noche's 0-kcal pre-gym option replaced, Libre's
// merienda raised). Source: user-provided macro recalculation, 2026-06-20.
// Not part of the build — edits src/data/plan.json directly.
const fs = require('fs');
const path = require('path');

const g = (name, qty) => ({ name, qty, unit: 'g' });
const ml = (name, qty) => ({ name, qty, unit: 'ml' });
const ud = (name, qty) => ({ name, qty, unit: 'ud' });
const cacito = (name, qty = 1) => ({ name, qty, unit: 'cacito' });
const lata = (name, qty) => ({ name, qty, unit: 'lata' });
const bote = (name, qty) => ({ name, qty, unit: 'bote' });

const macros = (prot, carbs, fat, kcal) => ({ prot: `${prot}g`, carbs: `${carbs}g`, fat: `${fat}g`, kcal: `${kcal}` });

const planPath = path.resolve(__dirname, '../src/data/plan.json');
const data = JSON.parse(fs.readFileSync(planPath, 'utf-8'));

// ── Global daily macro target ──
data.macros = [
  { label: 'Calorías', val: '2.780', unit: 'kcal/día', accent: true },
  { label: 'Proteína', val: '165g', unit: '2,1g/kg · siempre', accent: true },
  { label: 'Carbos', val: '290g', unit: 'por día', accent: false },
  { label: 'Grasas', val: '82g', unit: 'por día', accent: false },
];

function setVariant(shiftKey, mealId, idx, { title, desc, m, steps, ingredients }) {
  const meal = data.shifts[shiftKey].meals.find((x) => x.id === mealId);
  const v = meal.variants[idx];
  v.title = title;
  v.desc = desc;
  v.macros = m;
  if (steps) v.steps = steps;
  v.ingredients = ingredients;
}

// ════════════════════════ TARDE ════════════════════════

setVariant('t', 't-c1', 0, {
  title: 'Avena + huevos + plátano',
  desc: '80g harina de avena con 250ml leche semidesnatada · 3 huevos revueltos en sartén antiadherente con sal y pimentón · 1 plátano mediano (~120g)',
  m: macros(38, 70, 16, 578),
  ingredients: [g('Harina de avena', 80), ml('Leche semidesnatada', 250), ud('Huevos', 3), ud('Plátano', 1)],
});
setVariant('t', 't-c1', 1, {
  title: 'Overnight oats + huevos',
  desc: '80g harina de avena + 200ml leche + 20g mantequilla cacahuete · Preparado la noche anterior en tupper · 2 huevos duros aparte',
  m: macros(40, 66, 18, 594),
  ingredients: [g('Harina de avena', 80), ml('Leche semidesnatada', 200), g('Mantequilla de cacahuete', 20), ud('Huevos', 2)],
});
setVariant('t', 't-c1', 2, {
  title: 'Pancakes protéicos',
  desc: '80g harina de avena + 2 huevos + 130ml leche · Batido y a la sartén sin aceite · 150g skyr por encima',
  m: macros(40, 60, 16, 576),
  ingredients: [g('Harina de avena', 80), ud('Huevos', 2), ml('Leche semidesnatada', 130), g('Skyr natural', 150)],
});

setVariant('t', 't-c2', 0, {
  title: 'Batido de proteína + plátano',
  desc: '1 cacito isolate (27g) con 200ml leche desnatada · 1 plátano pequeño (~100g)',
  m: macros(28, 28, 5, 272),
  ingredients: [cacito('Isolate de proteína'), ml('Leche desnatada', 200), ud('Plátano', 1)],
});
setVariant('t', 't-c2', 1, {
  title: 'Skyr + plátano + frutos secos',
  desc: '150g skyr natural · 1 plátano mediano · 20g nueces · canela al gusto',
  m: macros(20, 30, 13, 305),
  steps: ['No necesita cocina: sirve el skyr en un bol, corta el plátano en rodajas por encima y añade las nueces y la canela.'],
  ingredients: [g('Skyr natural', 150), ud('Plátano', 1), g('Nueces', 20)],
});
setVariant('t', 't-c2', 2, {
  title: 'Batido isolate + manzana + almendras',
  desc: '1 cacito isolate (27g) con 250ml agua fría · 1 manzana · 20g almendras',
  m: macros(26, 30, 10, 294),
  ingredients: [cacito('Isolate de proteína'), ud('Manzana', 1), g('Almendras', 20)],
});

setVariant('t', 't-c3', 0, {
  title: 'Pollo + arroz + brócoli',
  desc: '180g pechuga de pollo a la plancha con ajo, limón y pimentón · 220g arroz blanco cocido (80g en seco) · 200g brócoli al vapor con AOVE (10ml)',
  m: macros(50, 68, 14, 598),
  ingredients: [g('Pechuga de pollo', 180), g('Arroz (en seco)', 80), g('Brócoli', 200), ml('AOVE', 10)],
});
setVariant('t', 't-c3', 1, {
  title: 'Ternera + patata + espinacas',
  desc: '160g filete de ternera magra a la plancha · 250g patata cocida con piel · 150g espinacas salteadas con AOVE (10ml)',
  m: macros(46, 58, 16, 562),
  ingredients: [g('Filete de ternera magra', 160), g('Patata', 250), g('Espinacas', 150), ml('AOVE', 10)],
});
setVariant('t', 't-c3', 2, {
  title: 'Salmón + quinoa + verdura',
  desc: '160g salmón al horno (180°C, 15 min) con eneldo y limón · 150g quinoa cocida (60g en seco) · 150g judías verdes al vapor · 10ml AOVE',
  m: macros(44, 54, 22, 594),
  ingredients: [g('Salmón', 160), g('Quinoa (en seco)', 60), g('Judías verdes', 150), ml('AOVE', 10)],
});

setVariant('t', 't-c4', 0, {
  title: 'Skyr + frutos secos + plátano',
  desc: '200g skyr natural sin azúcar · 30g nueces peladas · 1 plátano mediano · canela al gusto',
  m: macros(27, 35, 16, 390),
  steps: ['No necesita cocina: sirve el skyr en un bol, añade las nueces y el plátano en rodajas por encima, y espolvorea canela.'],
  ingredients: [g('Skyr natural', 200), g('Nueces', 30), ud('Plátano', 1)],
});
setVariant('t', 't-c4', 1, {
  title: 'Queso cottage + mantequilla cacahuete',
  desc: '200g queso cottage 0% · 25g mantequilla de cacahuete · 1 manzana',
  m: macros(32, 26, 12, 340),
  ingredients: [g('Queso cottage', 200), g('Mantequilla de cacahuete', 25), ud('Manzana', 1)],
});
setVariant('t', 't-c4', 2, {
  title: 'Huevos duros + atún',
  desc: '3 huevos duros (cocidos la noche anterior) · 1 lata atún natural (80g) · 5 crackers de arroz',
  m: macros(42, 20, 14, 374),
  ingredients: [ud('Huevos', 3), lata('Atún en lata natural', 1), ud('Crackers de arroz', 5)],
});

setVariant('t', 't-c5', 0, {
  title: 'Cottage + mantequilla cacahuete + tostadas',
  desc: '200g queso cottage · 30g mantequilla de cacahuete · 2 tostadas integrales · canela',
  m: macros(34, 30, 14, 380),
  steps: [
    'Tuesta el pan en la tostadora.',
    'Pon el queso cottage en un bol, añade la mantequilla de cacahuete por encima, espolvorea canela, y sirve junto con las tostadas.',
  ],
  ingredients: [g('Queso cottage', 200), g('Mantequilla de cacahuete', 30), ud('Pan integral (rebanada)', 2)],
});
setVariant('t', 't-c5', 1, {
  title: 'Skyr + almendras + tortitas',
  desc: '200g skyr natural · 25g almendras crudas · 2 tortitas de arroz · canela',
  m: macros(26, 22, 14, 318),
  ingredients: [g('Skyr natural', 200), g('Almendras', 25), ud('Tortitas de arroz', 2)],
});
setVariant('t', 't-c5', 2, {
  title: 'Tortilla de claras + tostadas',
  desc: '3 claras de huevo + 1 huevo entero · sartén antiadherente sin aceite · 2 tostadas integrales · sal y pimienta',
  m: macros(26, 26, 8, 280),
  steps: [
    'Tuesta el pan en la tostadora.',
    'Bate las claras con el huevo entero, sal y pimienta. Vierte en una sartén antiadherente sin aceite a fuego medio y cuaja 2-3 min por cada lado.',
  ],
  ingredients: [ud('Claras de huevo', 3), ud('Huevos', 1), ud('Pan integral (rebanada)', 2)],
});

// ════════════════════════ MAÑANA ════════════════════════
// m-c1 (desayuno) y m-c6 (toma nocturna) ya estaban bien — sin cambios.

setVariant('m', 'm-c2', 0, {
  title: 'Skyr + frutos secos + plátano',
  desc: '200g skyr natural sin azúcar · 30g nueces peladas · 1 plátano mediano',
  m: macros(28, 40, 16, 416),
  steps: ['No necesita cocina: sirve el skyr en un bol, añade las nueces y el plátano en rodajas por encima.'],
  ingredients: [g('Skyr natural', 200), g('Nueces', 30), ud('Plátano', 1)],
});
setVariant('m', 'm-c2', 1, {
  title: 'Queso cottage + mantequilla cacahuete',
  desc: '200g queso cottage · 30g mantequilla de cacahuete (1 cda sopera) · 1 manzana',
  m: macros(32, 22, 14, 342),
  ingredients: [g('Queso cottage', 200), g('Mantequilla de cacahuete', 30), ud('Manzana', 1)],
});
setVariant('m', 'm-c2', 2, {
  title: 'Huevos duros + atún + crackers + fruta',
  desc: '2 huevos duros (cocidos la noche anterior) · 1 lata atún natural (80g escurrido) · 5 crackers de arroz · 1 pieza de fruta',
  m: macros(38, 28, 12, 374),
  ingredients: [ud('Huevos', 2), lata('Atún en lata natural', 1), ud('Crackers de arroz', 5), ud('Manzana', 1)],
});

setVariant('m', 'm-c3', 0, {
  title: 'Pollo + arroz + brócoli + fruta',
  desc: '180g pechuga de pollo a la plancha con ajo, limón y pimentón · 220g arroz blanco cocido (80g en seco) · 200g brócoli al vapor · 10ml AOVE · 1 manzana de postre',
  m: macros(50, 89, 13, 668),
  ingredients: [g('Pechuga de pollo', 180), g('Arroz (en seco)', 80), g('Brócoli', 200), ml('AOVE', 10), ud('Manzana', 1)],
});
setVariant('m', 'm-c3', 1, {
  title: 'Ternera + patata + espinacas + fruta',
  desc: '160g filete de ternera magra a la plancha · 280g patata cocida con piel · 150g espinacas salteadas con AOVE (10ml) · 1 manzana de postre',
  m: macros(46, 87, 15, 666),
  ingredients: [g('Filete de ternera magra', 160), g('Patata', 280), g('Espinacas', 150), ml('AOVE', 10), ud('Manzana', 1)],
});
setVariant('m', 'm-c3', 2, {
  title: 'Salmón + quinoa + judías verdes',
  desc: '180g salmón al horno (180°C 15 min) con eneldo y limón · 180g quinoa cocida (72g en seco) · 150g judías verdes al vapor · 10ml AOVE',
  m: macros(48, 60, 22, 626),
  ingredients: [g('Salmón', 180), g('Quinoa (en seco)', 72), g('Judías verdes', 150), ml('AOVE', 10)],
});

setVariant('m', 'm-c5', 0, {
  title: 'Pavo + boniato + ensalada + lentejas',
  desc: '180g filete de pavo a la plancha con mostaza · 200g boniato asado al horno · ensalada grande con tomate, pepino y 15ml AOVE · 150g lentejas cocidas',
  m: macros(58, 76, 17, 678),
  steps: [
    'Precalienta el horno a 200°C. Pincha el boniato con un tenedor y hornéalo entero 35-40 min hasta que esté blando.',
    'Unta el filete de pavo con mostaza y hazlo a la plancha 3-4 min por cada lado.',
    'Corta el tomate y el pepino para la ensalada, alíñala con el AOVE, y calienta las lentejas escurridas 2 min en el microondas o en un cazo.',
  ],
  ingredients: [g('Filete de pavo', 180), g('Boniato', 200), ud('Tomate', 1), ud('Pepino', 1), ml('AOVE', 15), bote('Lentejas cocidas', 0.75)],
});
setVariant('m', 'm-c5', 1, {
  title: 'Merluza + lentejas + verdura + pan',
  desc: '180g merluza a la plancha con limón · 200g lentejas cocidas (bote escurrido) · 150g verdura al vapor · 10ml AOVE · 2 rebanadas de pan integral',
  m: macros(54, 78, 15, 656),
  steps: [
    'Salpimienta la merluza y hazla a la plancha 2-3 min por cada lado con un chorrito de limón.',
    'Escurre las lentejas de bote y caliéntalas si lo prefieres.',
    'Cuece la verdura al vapor 8-10 min, alíñalo todo con el AOVE, y tuesta el pan integral.',
  ],
  ingredients: [g('Merluza', 180), bote('Lentejas cocidas', 1), g('Verdura variada', 150), ml('AOVE', 10), ud('Pan integral (rebanada)', 2)],
});
setVariant('m', 'm-c5', 2, {
  title: 'Huevos + pasta integral + tomate',
  desc: '4 huevos revueltos · 100g pasta integral cocida (38g en seco) · salsa de tomate natural con albahaca · 10ml AOVE',
  m: macros(38, 56, 20, 558),
  ingredients: [ud('Huevos', 4), g('Pasta integral (en seco)', 38), g('Salsa de tomate natural', 100), ml('AOVE', 10)],
});

// ════════════════════════ NOCHE ════════════════════════
// Reemplaza la opción de 0 kcal del snack pre-gym.

setVariant('n', 'n-c2', 2, {
  title: 'Skyr + plátano',
  desc: '150g skyr natural · 1 plátano mediano · canela al gusto',
  m: macros(18, 30, 1, 250),
  steps: ['No necesita cocina: sirve el skyr en un bol con el plátano en rodajas y canela.'],
  ingredients: [g('Skyr natural', 150), ud('Plátano', 1)],
});

// ════════════════════════ LIBRE ════════════════════════

setVariant('l', 'l-c3', 0, {
  title: 'Skyr + mantequilla cacahuete + plátano',
  desc: '200g skyr · 30g mantequilla de cacahuete · 1 plátano',
  m: macros(28, 44, 14, 418),
  ingredients: [g('Skyr natural', 200), g('Mantequilla de cacahuete', 30), ud('Plátano', 1)],
});
setVariant('l', 'l-c3', 1, {
  title: 'Cottage + avena fría + frutos rojos + frutos secos',
  desc: '200g queso cottage · 50g harina de avena remojada en leche (20 min) · puñado frutos rojos · 20g nueces',
  m: macros(32, 40, 14, 414),
  ingredients: [g('Queso cottage', 200), g('Harina de avena', 50), g('Frutos rojos', 50), g('Nueces', 20)],
});
setVariant('l', 'l-c3', 2, {
  title: 'Tostadas + atún + tomate',
  desc: '3 rebanadas pan integral tostado · 2 latas atún natural (160g) · tomate en rodajas + 10ml AOVE',
  m: macros(46, 50, 14, 514),
  ingredients: [ud('Pan integral (rebanada)', 3), lata('Atún en lata natural', 2), ud('Tomate', 1), ml('AOVE', 10)],
});

fs.writeFileSync(planPath, JSON.stringify(data, null, 2), 'utf-8');
console.log('Done.');
