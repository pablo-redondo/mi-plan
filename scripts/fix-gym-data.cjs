// One-off patch: the original extraction kept the "■ "/"○ "/"⏱ "/"💤 " glyphs
// embedded inside sets/reps/duration/rest strings, which GymDayAccordion then
// prefixed *again* in JSX — duplicated symbols on screen. This strips those
// glyphs, splits the combined rest string into per-type values, and tags
// each exercise as compound/isolation (not present in the original HTML —
// authored here from standard PPL programming conventions) so the UI can
// show the right rest time and a real compound/isolation distinction.
const fs = require('fs');
const path = require('path');

const COMPOUND_EXERCISES = new Set([
  'Press banca plano con barra',
  'Press banca inclinado con mancuernas',
  'Press militar con barra (de pie)',
  'Fondos en paralelas',
  'Dominadas',
  'Remo con barra pronado',
  'Remo en polea baja agarre neutro',
  'Sentadilla con barra trasera',
  'Peso muerto rumano',
  'Prensa de piernas',
  'Zancadas andando con mancuernas',
]);

function classify(name) {
  return COMPOUND_EXERCISES.has(name) ? 'compound' : 'isolation';
}

function stripIcon(s) {
  return s.replace(/^[^\w\d]+\s*/u, '').trim();
}

const planPath = path.resolve(__dirname, '../src/data/plan.json');
const data = JSON.parse(fs.readFileSync(planPath, 'utf-8'));

for (const day of Object.values(data.gym.days)) {
  day.duration = stripIcon(day.duration);

  // rest was "💤 90s compuestos · 60s aislamientos"
  const restClean = stripIcon(day.rest);
  const match = restClean.match(/(\d+s)\s*compuestos\s*·\s*(\d+s)\s*aislamientos/);
  day.restCompound = match ? match[1] : restClean;
  day.restIsolation = match ? match[2] : restClean;
  delete day.rest;

  for (const ex of day.exercises) {
    ex.sets = stripIcon(ex.sets);
    ex.reps = stripIcon(ex.reps);
    ex.type = classify(ex.name);
  }
}

fs.writeFileSync(planPath, JSON.stringify(data, null, 2), 'utf-8');
console.log('Patched gym data. Sample:', JSON.stringify(data.gym.days.gA.exercises[0]));
console.log('gA rest:', data.gym.days.gA.restCompound, '/', data.gym.days.gA.restIsolation);
