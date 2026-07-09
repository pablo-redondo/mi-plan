// One-off migration script: parses the original plan_pablo_v9.html and extracts
// structured JSON for the React rewrite. Not part of the app build.
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const srcPath = path.resolve(__dirname, '../../rutina/plan_pablo_v9.html');
const html = fs.readFileSync(srcPath, 'utf-8');
const $ = cheerio.load(html);

function text($el) {
  return $el.text().replace(/\s+/g, ' ').trim();
}

function parseMacros($scope) {
  const vm = $scope.find('> .v-macros > .vm');
  // each .vm is "<num+unit text node>" + "<span>label</span>" — keep only the number part
  const vals = vm.map((_, el) => $(el).contents().first().text().trim()).get();
  return {
    prot: vals[0] || '',
    carbs: vals[1] || '',
    fat: vals[2] || '',
    kcal: vals[3] || '',
  };
}

function parseMealCard($card) {
  const id = $card.find('.meal-body').attr('id');
  const time = text($card.find('.meal-time'));
  const name = text($card.find('.meal-name'));
  const numStyle = $card.find('.meal-num').attr('style') || '';
  const variants = $card.find('.variant').map((_, vEl) => {
    const $v = $(vEl);
    return {
      title: text($v.find('> .v-title')),
      desc: text($v.find('> .v-desc')),
      macros: parseMacros($v),
      supl: $v.find('> .v-supl').length ? text($v.find('> .v-supl')) : null,
      tip: $v.find('> .v-tip').length ? text($v.find('> .v-tip')) : null,
    };
  }).get();
  return { id, time, name, numStyle, variants };
}

function parseFreeBlock($block) {
  const tag = text($block.find('.free-tag'));
  const title = text($block.find('.free-title'));
  const icon = text($block.find('.free-icon'));
  const iconStyle = $block.find('.free-icon').attr('style') || '';
  const rows = $block.find('.free-row').map((_, rEl) => {
    const $r = $(rEl);
    return {
      icon: text($r.find('.free-row-icon')),
      iconStyle: $r.find('.free-row-icon').attr('style') || '',
      html: $r.find('> div').last().html(),
    };
  }).get();
  return { tag, title, icon, iconStyle, rows };
}

function parseShift(shiftKey) {
  const $plan = $(`#plan-${shiftKey}`);
  const badgeStyle = $plan.find('.week-badge').attr('style') || '';
  const badgeText = text($plan.find('.week-badge'));
  const $alert = $plan.find('> .alert').first();
  const alertClass = ($alert.attr('class') || '').split(' ').find((c) => c.startsWith('alert-'));
  const alertText = text($alert).replace(/^[^\w¡A-Za-zÁÉÍÓÚáéíóúÑñ]+/, '').trim();
  const meals = $plan.find('> .meal-card').map((_, c) => parseMealCard($(c))).get();
  const freeBlocks = $plan.find('> .free-block').map((_, b) => parseFreeBlock($(b))).get();
  return { badgeStyle, badgeText, alertClass, alertText, meals, freeBlocks };
}

// .ex-meta2/.acc-meta spans carry a leading glyph (■ ○ ⏱ 💤) as plain text
// inside the element — strip it here since the UI adds its own icon/symbol.
function stripIcon(s) {
  return s.replace(/^[^\w\d]+\s*/u, '').trim();
}

function parseExercise($ex) {
  const name = text($ex.find('.ex-name')).replace(/CLAVE\s*$/, '').trim();
  const clave = $ex.find('.ex-badge').length > 0;
  const meta = $ex.find('.ex-meta2 span').map((_, s) => text($(s))).get();
  const note = $ex.find('.ex-note').length ? text($ex.find('.ex-note')) : null;
  // `type` (compound/isolation) isn't in the source HTML and the combined
  // "90s compuestos · 60s aislamientos" rest string needs splitting per
  // exercise — both were done as a one-off pass directly on plan.json.
  return { name, clave, sets: stripIcon(meta[0] || ''), reps: stripIcon(meta[1] || ''), note };
}

function parseGymDay(id) {
  const $btn = $(`button[onclick="tg('${id}')"]`);
  const badge = text($btn.find('.acc-badge'));
  const badgeStyle = $btn.find('.acc-badge').attr('style') || '';
  const title = $btn.find('.acc-left').text().replace(badge, '').trim();
  const $body = $(`#${id}`);
  const meta = $body.find('.acc-meta span').map((_, s) => text($(s))).get();
  const exercises = $body.find('.ex').map((_, e) => parseExercise($(e))).get();
  return {
    badge,
    badgeStyle,
    title,
    duration: stripIcon(meta[0] || ''),
    rest: stripIcon(meta[1] || ''),
    exercises,
  };
}

function parsePhases() {
  return $('.phase').map((_, p) => {
    const $p = $(p);
    return {
      tag: text($p.find('.phase-tag')),
      title: text($p.find('.phase-title')),
      desc: text($p.find('.phase-desc')),
    };
  }).get();
}

function parseSupplements() {
  return $('#s-supl .sup').map((_, s) => {
    const $s = $(s);
    const icon = text($s.find('.sup-icon'));
    const iconStyle = $s.find('.sup-icon').attr('style') || '';
    const name = text($s.find('.sup-name'));
    const brand = text($s.find('.sup-brand'));
    const rows = $s.find('.sup-row').map((_, r) => {
      const $r = $(r);
      return { key: text($r.find('.sup-key')), val: text($r.find('.sup-val')) };
    }).get();
    return { icon, iconStyle, name, brand, rows };
  }).get();
}

function parseRuleCards(scopeSelector) {
  // Use .toArray() + native .map(), not cheerio's .map().get() — cheerio's
  // map auto-flattens (jQuery-style) when the callback returns an array,
  // which would collapse this into one flat list instead of one array per card.
  return $(scopeSelector)
    .toArray()
    .map((card) => {
      const $card = $(card);
      return $card
        .find('.rule')
        .toArray()
        .map((r) => {
          const $r = $(r);
          const icon = text($r.find('.rule-icon'));
          const ok = $r.find('.rule-icon').hasClass('rule-ok');
          const no = $r.find('.rule-icon').hasClass('rule-no');
          const iconStyle = $r.find('.rule-icon').attr('style') || '';
          const html = $r.find('> div').last().html();
          return { icon, ok, no, iconStyle, html };
        });
    });
}

const data = {
  header: {
    sub: text($('.header-sub')),
    badge: text($('.header-badge')),
  },
  macros: $('.mgrid .mc').map((_, el) => {
    const $el = $(el);
    return {
      label: text($el.find('.mc-label')),
      val: text($el.find('.mc-val')),
      unit: text($el.find('.mc-unit')),
      accent: $el.hasClass('accent-card'),
    };
  }).get(),
  cyclePhases: $('.cycle-phases .cp').map((_, el) => {
    const $el = $(el);
    return {
      label: $el.find('> div').first().text().trim(),
      sub: $el.find('.cp-label').html(),
      style: $el.attr('style') || '',
    };
  }).get(),
  cycleTitle: text($('.cycle-title')),
  shifts: {
    t: parseShift('t'),
    m: parseShift('m'),
    n: parseShift('n'),
    l: parseShift('l'),
  },
  gym: {
    intro: text($('#s-gym .alert').first()),
    schedule: $('#s-gym .card').first().find('.stat-row').map((_, r) => {
      const $r = $(r);
      return { key: text($r.find('.stat-key')), val: text($r.find('.stat-val')), valStyle: $r.find('.stat-val').attr('style') || '' };
    }).get(),
    days: { gA: parseGymDay('gA'), gB: parseGymDay('gB'), gC: parseGymDay('gC') },
    phases: parsePhases(),
  },
  supplements: parseSupplements(),
  suplRules: parseRuleCards('#s-supl .card'),
  reglas: {
    inamovibles: parseRuleCards('#s-reglas .card')[0],
    progreso: parseRuleCards('#s-reglas .card')[1],
    tuppers: parseRuleCards('#s-reglas .card')[2],
  },
};

const outPath = path.resolve(__dirname, '../src/data/plan.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(data, null, 2), 'utf-8');
console.log('Written', outPath);
console.log('Macros:', data.macros.length, '| Shifts meals:', Object.values(data.shifts).map(s => s.meals.length));
console.log('Gym exercises:', Object.values(data.gym.days).map(d => d.exercises.length));
console.log('Supplements:', data.supplements.length);
