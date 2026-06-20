// One-off content script: adds structured ingredients (name/qty/unit) to every
// meal variant, keyed by recipe title, so the "Compra" section can aggregate
// a shopping list across a week of selected meals. Cooked-weight quantities
// in descriptions (e.g. "350g arroz cocido (125g en seco)") are converted to
// the raw/dry weight, since that's what you actually buy. Pantry staples
// (salt, pepper, spices, vinegar, oil for cooking surfaces) are intentionally
// left out. Not part of the build.
const fs = require('fs');
const path = require('path');

const g = (name, qty) => ({ name, qty, unit: 'g' });
const ml = (name, qty) => ({ name, qty, unit: 'ml' });
const ud = (name, qty) => ({ name, qty, unit: 'ud' });
const cacito = (name, qty = 1) => ({ name, qty, unit: 'cacito' });
const diente = (name, qty) => ({ name, qty, unit: 'diente' });
const lata = (name, qty) => ({ name, qty, unit: 'lata' });
const bote = (name, qty) => ({ name, qty, unit: 'bote' });

const INGREDIENTS = {
  'Avena + huevos + plátano': [g('Harina de avena', 90), ml('Leche semidesnatada', 250), ud('Huevos', 2), ud('Plátano', 1)],
  'Overnight oats + huevos': [g('Harina de avena', 90), ml('Leche semidesnatada', 220), g('Mantequilla de cacahuete', 20), ud('Huevos', 2)],
  'Pancakes protéicos': [g('Harina de avena', 90), ud('Huevos', 2), ml('Leche semidesnatada', 130), g('Skyr natural', 150), g('Frutos rojos', 50)],
  'Batido de proteína + plátano + tortitas de arroz': [cacito('Isolate de proteína'), ml('Leche desnatada', 200), ud('Plátano', 1), ud('Tortitas de arroz', 2)],
  'Skyr + plátano + miel': [g('Skyr natural', 150), ud('Plátano', 1), g('Miel', 15)],
  'Batido isolate + manzana + almendras': [cacito('Isolate de proteína'), ud('Manzana', 1), g('Almendras', 20)],
  'Pollo + arroz + brócoli': [g('Pechuga de pollo', 200), g('Arroz (en seco)', 125), g('Brócoli', 200), ml('AOVE', 15)],
  'Ternera + patata + espinacas': [g('Filete de ternera magra', 180), g('Patata', 400), g('Espinacas', 150), diente('Ajo', 1), ml('AOVE', 15)],
  'Salmón + quinoa + verdura': [g('Salmón', 180), g('Quinoa (en seco)', 110), g('Judías verdes', 150), ml('AOVE', 10)],
  'Skyr + frutos secos': [g('Skyr natural', 200), g('Nueces', 30), ud('Plátano', 1), g('Muesli sin azúcar', 20)],
  'Queso cottage + mantequilla cacahuete': [g('Queso cottage', 200), g('Mantequilla de cacahuete', 25), ud('Tortitas de arroz', 2), ud('Manzana', 1)],
  'Huevos duros + atún': [ud('Huevos', 3), lata('Atún en lata natural', 1), ud('Crackers de arroz', 8), ud('Manzana', 1)],
  'Cottage + mantequilla cacahuete': [g('Queso cottage', 200), g('Mantequilla de cacahuete', 30)],
  'Skyr + almendras': [g('Skyr natural', 200), g('Almendras', 25)],
  'Tortilla de claras': [ud('Claras de huevo', 4), ud('Huevos', 1)],
  'Batido rápido de avena': [g('Harina de avena', 80), cacito('Isolate de proteína'), ml('Leche semidesnatada', 300), ud('Plátano', 1)],
  'Overnight oats (preparado la noche antes)': [g('Harina de avena', 80), ml('Leche semidesnatada', 200), g('Mantequilla de cacahuete', 30), ud('Huevos', 2)],
  'Tostadas con pavo y huevos': [ud('Pan integral (rebanada)', 3), ud('Huevos', 3), g('Pavo en lonchas', 100)],
  'Huevos duros + atún + crackers': [ud('Huevos', 2), lata('Atún en lata natural', 1), ud('Crackers de arroz', 5)],
  'Salmón + quinoa + judías verdes': [g('Salmón', 180), g('Quinoa (en seco)', 60), g('Judías verdes', 150), ml('AOVE', 10)],
  'Pavo + boniato + ensalada': [g('Filete de pavo', 200), g('Boniato', 200), ud('Tomate', 1), ud('Pepino', 1), ml('AOVE', 15)],
  'Merluza + lentejas + verdura': [g('Merluza', 200), bote('Lentejas cocidas', 1), g('Verdura variada', 150), ml('AOVE', 10)],
  'Huevos + pasta integral + tomate': [ud('Huevos', 4), g('Pasta integral (en seco)', 30), g('Salsa de tomate natural', 100), ml('AOVE', 10)],
  'Cottage + mantequilla de cacahuete': [g('Queso cottage', 200), g('Mantequilla de cacahuete', 30)],
  'Batido caseína casero': [cacito('Isolate de proteína'), g('Skyr natural', 150), ml('Leche semidesnatada', 150)],
  'Huevos + avena + plátano': [ud('Huevos', 4), g('Harina de avena', 80), ml('Leche semidesnatada', 250), ud('Plátano', 1)],
  'Pancakes de avena + cottage': [g('Harina de avena', 80), ud('Huevos', 3), ml('Leche semidesnatada', 150), g('Queso cottage', 150), g('Miel', 10)],
  'Bowl arroz + huevo + aguacate': [g('Arroz (en seco)', 80), ud('Huevos', 3), ud('Aguacate', 0.5), ml('Salsa de soja', 15)],
  'Plátano + batido isolate': [ud('Plátano', 1), cacito('Isolate de proteína'), ml('Leche desnatada', 250)],
  'Skyr + fruta': [g('Skyr natural', 150), ud('Manzana', 1)],
  'Nada si la C1 fue hace menos de 2h': [],
  'Ternera + patata + pimientos': [g('Filete de ternera magra', 180), g('Patata', 250), ud('Pimiento', 2), ml('AOVE', 10)],
  'Salmón + quinoa + espinacas': [g('Salmón', 180), g('Quinoa (en seco)', 60), g('Espinacas', 150), ml('AOVE', 10)],
  'Huevos duros + atún + aguacate': [ud('Huevos', 3), lata('Atún en lata natural', 1), ud('Aguacate', 0.5)],
  'Batido isolate': [cacito('Isolate de proteína')],
  '2 huevos duros': [ud('Huevos', 2)],
  '25g frutos secos': [g('Almendras', 25)],
  'Huevos + avena + fruta': [ud('Huevos', 4), g('Harina de avena', 80), ml('Leche semidesnatada', 250), ud('Plátano', 1), g('Frutos rojos', 50)],
  'Pancakes + skyr + frutos rojos': [g('Harina de avena', 80), ud('Huevos', 4), ml('Leche semidesnatada', 150), g('Skyr natural', 150), g('Frutos rojos', 50), g('Miel', 10)],
  'Tostadas + salmón ahumado + aguacate': [ud('Pan integral (rebanada)', 3), g('Salmón ahumado', 100), ud('Aguacate', 0.5), ud('Huevos', 3), ud('Tomate', 1)],
  'Pollo + arroz + verdura variada': [g('Pechuga de pollo', 200), g('Arroz (en seco)', 80), g('Verdura variada', 200), ml('AOVE', 10)],
  'Ternera + patata + ensalada': [g('Filete de ternera magra', 200), g('Patata', 300), ud('Lechuga', 1), ud('Tomate', 1), ud('Pepino', 1), ml('AOVE', 15)],
  'Bowl atún + arroz + aguacate': [lata('Atún en lata natural', 2), g('Arroz (en seco)', 80), ud('Aguacate', 0.5), ud('Tomate', 1), ud('Pepino', 1), ml('Salsa de soja', 15)],
  'Skyr + mantequilla cacahuete + plátano': [g('Skyr natural', 200), g('Mantequilla de cacahuete', 30), ud('Plátano', 1)],
  'Cottage + avena fría + frutos rojos': [g('Queso cottage', 200), g('Harina de avena', 50), ml('Leche semidesnatada', 100), g('Frutos rojos', 50)],
  'Tostadas + atún + tomate': [ud('Pan integral (rebanada)', 3), lata('Atún en lata natural', 2), ud('Tomate', 1), ml('AOVE', 10)],
  'Salmón + patata + espinacas': [g('Salmón', 180), g('Patata', 250), g('Espinacas', 150), diente('Ajo', 1), ml('AOVE', 10)],
  'Pavo + quinoa + aguacate': [g('Filete de pavo', 200), g('Quinoa (en seco)', 60), ud('Aguacate', 0.5), g('Tomate cherry', 100), ml('AOVE', 10)],
};

const planPath = path.resolve(__dirname, '../src/data/plan.json');
const data = JSON.parse(fs.readFileSync(planPath, 'utf-8'));

let applied = 0;
const missing = new Set();
for (const shift of Object.values(data.shifts)) {
  for (const meal of shift.meals) {
    for (const variant of meal.variants) {
      if (Object.prototype.hasOwnProperty.call(INGREDIENTS, variant.title)) {
        variant.ingredients = INGREDIENTS[variant.title];
        applied++;
      } else {
        missing.add(variant.title);
        variant.ingredients = [];
      }
    }
  }
}

fs.writeFileSync(planPath, JSON.stringify(data, null, 2), 'utf-8');
console.log('Applied ingredients to', applied, 'variants.');
if (missing.size) console.log('Missing recipes (left empty):', [...missing]);
