import { useState } from 'react';
import plan from '../data/plan.json';
import type { PlanData } from '../types/plan';
import { Product } from '../components/art/Product';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';
import { Panel } from '../components/Panel';
import { RuleList } from '../components/RuleList';
import { Segmented } from '../components/Segmented';
import { Sheet } from '../components/Sheet';

const data = plan as unknown as PlanData;

type View = 'suplementos' | 'reglas';

export function Info() {
  const [view, setView] = useState<View>('suplementos');
  const tabs = (
    <Segmented
      label="Vista de info"
      value={view}
      onChange={setView}
      options={[
        { key: 'suplementos', label: 'Suplementos' },
        { key: 'reglas', label: 'Reglas' },
      ]}
    />
  );
  return view === 'suplementos' ? <Supplements tabs={tabs} /> : <Rules tabs={tabs} />;
}

function Supplements({ tabs }: { tabs: React.ReactNode }) {
  const [selected, setSelected] = useState(0);
  const [routineOpen, setRoutineOpen] = useState(false);
  const sup = data.supplements[selected];
  const [lead, ...rows] = sup.rows;
  const routine = data.suplRules[0];

  return (
    <div className="flex h-full flex-col gap-2.5 land:grid land:grid-cols-2 land:gap-3 desk:grid desk:grid-cols-[minmax(340px,40%)_minmax(0,1fr)] desk:gap-4">
      <div className="flex min-h-0 flex-[6] flex-col gap-2.5 desk:gap-4">
        {tabs}
        <Panel className="flex min-h-[240px] flex-1 flex-col p-4 desk:p-6">
          <h1 className="display shrink-0 text-[21px] short:hidden desk:text-[32px]">Tu pedido Myprotein</h1>
          {/* Desktop: the chosen product, big, above the shelf. */}
          <div key={`big-${selected}`} className="mt-4 hidden min-h-0 flex-1 justify-center desk:flex">
            <Product emoji={sup.icon} className="slide-in h-full max-w-full" />
          </div>
          <div className="mt-2 grid min-h-[72px] flex-1 grid-cols-5 grid-rows-1 desk:h-[20%] desk:flex-none gap-1.5 border-b-[6px] border-onpanel">
            {data.supplements.map((s, i) => (
              <button
                key={i}
                type="button"
                aria-label={s.name}
                aria-pressed={i === selected}
                onClick={() => setSelected(i)}
                className={`flex min-h-0 items-end justify-center transition-opacity duration-300 ${
                  i === selected ? '' : 'opacity-55 hover:opacity-80'
                }`}
              >
                <Product
                  emoji={s.icon}
                  className={`h-full max-h-[230px] w-full origin-bottom transition-transform duration-300 ease-out-expo ${i === selected ? 'scale-100' : 'scale-88'}`}
                />
              </button>
            ))}
          </div>
          <div key={selected} className="stagger-in mt-3 shrink-0 short:mt-2 desk:mt-5" aria-live="polite">
            <h2 className="display text-[21px] desk:text-[26px]">{sup.name}</h2>
            <p className="mt-0.5 text-[14px] short:hidden">{sup.brand}</p>
            <p className="mt-2 text-[14px] font-semibold desk:mt-4">{lead.key}</p>
            <p className="display text-[19px] text-balance desk:text-[26px]">{lead.val}</p>
          </div>
        </Panel>
      </div>

      <div className="flex min-h-0 min-w-0 flex-[5] flex-col gap-2.5 tab:flex-row desk:gap-4">
        <Card title="Detalles" className="flex-[5]">
          <dl key={selected} className="flex flex-1 flex-col">
            {rows.map((row, i) => (
              <div
                key={i}
                className="grid flex-1 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-4 border-b border-border py-1 text-[15px] leading-snug last:border-b-0 short:py-1 short:text-[14px] desk:text-[16px] roomy:text-[18px]"
              >
                <dt className="text-sub">{row.key}</dt>
                <dd className="font-semibold">{row.val}</dd>
              </div>
            ))}
          </dl>
        </Card>
        {routine && (
          <>
            <Card title="Cada día" className="hidden flex-[4] tab:flex desk:flex">
              <RuleList rules={routine} />
            </Card>
            <button
              type="button"
              onClick={() => setRoutineOpen(true)}
              className="flex min-h-[52px] shrink-0 items-center justify-between rounded-full bg-surface2 px-5 text-[15px] font-bold hover:bg-surface3 tab:hidden desk:hidden"
            >
              Qué tomar cada día
              <Icon name="arrow" className="size-5" />
            </button>
          </>
        )}
      </div>

      {routineOpen && (
        <Sheet title="Cada día" onClose={() => setRoutineOpen(false)}>
          <RuleList rules={routine} />
        </Sheet>
      )}
    </div>
  );
}

const { inamovibles, progreso, tuppers } = data.reglas;
const RULE_GROUPS = [
  { title: 'Siempre', rules: inamovibles.filter((r) => !r.no) },
  { title: 'Nunca', rules: inamovibles.filter((r) => r.no) },
  { title: 'Progreso', rules: progreso },
  { title: 'Tuppers', rules: tuppers },
];

function Rules({ tabs }: { tabs: React.ReactNode }) {
  const [group, setGroup] = useState(0);
  const [always, never, progress, meals] = RULE_GROUPS;

  return (
    <div className="flex h-full flex-col gap-2.5 land:grid land:grid-cols-2 land:grid-rows-[auto_minmax(0,1fr)] desk:grid desk:grid-cols-3 desk:gap-4">
      {/* Small screens: one group at a time. */}
      <div className="contents desk:hidden">
        {tabs}
        <Panel className="shrink-0 p-4 pb-2.5 short:p-2 land:p-0">
          <h1 className="display text-[21px] land:hidden short:hidden">Las reglas del plan</h1>
          <div className="mt-3 grid grid-cols-4 gap-1 rounded-2xl bg-onpanel/10 p-1 land:mt-0 short:mt-0" role="group" aria-label="Grupo de reglas">
            {RULE_GROUPS.map((g, i) => (
              <button
                key={g.title}
                type="button"
                aria-pressed={i === group}
                onClick={() => setGroup(i)}
                className={`min-h-11 rounded-xl text-[14px] font-semibold transition-colors ${
                  i === group ? 'bg-onpanel text-panel' : 'hover:bg-onpanel/10'
                }`}
              >
                {g.title}
              </button>
            ))}
          </div>
        </Panel>
        <Card key={group} className="flex-1 land:col-span-2">
          <RuleList rules={RULE_GROUPS[group].rules} />
        </Card>
      </div>

      {/* Desktop: all of them. */}
      <div className="hidden min-h-0 flex-col gap-4 desk:flex">
        {tabs}
        <Card title={always.title} className="flex-1">
          <RuleList rules={always.rules} />
        </Card>
      </div>
      <div className="hidden min-h-0 flex-col gap-4 desk:flex">
        <Card title={never.title} className="flex-[3]">
          <RuleList rules={never.rules} />
        </Card>
        <Card title="Cómo medir el progreso" className="flex-[4]">
          <RuleList rules={progress.rules} />
        </Card>
      </div>
      <Card title="Tuppers rápidos para el turno" className="hidden desk:flex">
        <RuleList rules={meals.rules} />
      </Card>
    </div>
  );
}
