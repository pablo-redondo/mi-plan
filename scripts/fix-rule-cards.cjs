// One-off patch: re-derives suplRules/reglas from the original HTML using the
// corrected parseRuleCards (see extract-data.cjs) and merges them into the
// existing plan.json, leaving everything else (steps, edited meals) untouched.
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const srcPath = path.resolve(__dirname, '../../rutina/plan_pablo_v9.html');
const html = fs.readFileSync(srcPath, 'utf-8');
const $ = cheerio.load(html);

function text($el) {
  return $el.text().replace(/\s+/g, ' ').trim();
}

function parseRuleCards(scopeSelector) {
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

const planPath = path.resolve(__dirname, '../src/data/plan.json');
const data = JSON.parse(fs.readFileSync(planPath, 'utf-8'));

const suplCards = parseRuleCards('#s-supl .card');
const reglasCards = parseRuleCards('#s-reglas .card');

data.suplRules = suplCards;
data.reglas = {
  inamovibles: reglasCards[0],
  progreso: reglasCards[1],
  tuppers: reglasCards[2],
};

fs.writeFileSync(planPath, JSON.stringify(data, null, 2), 'utf-8');
console.log('suplRules:', suplCards.map((c) => c.length));
console.log('reglas:', Object.fromEntries(Object.entries(data.reglas).map(([k, v]) => [k, v.length])));
