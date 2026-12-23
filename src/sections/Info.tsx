import { useState } from 'react';
import plan from '../data/plan.json';
import type { PlanData, Supplement } from '../types/plan';
import { Product } from '../components/art/Product';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';
import { Panel } from '../components/Panel';
import { RuleList } from '../components/RuleList';
import { Segmented } from '../components/Segmented';
import { Sheet } from '../components/Sheet';
import { useIsDesk } from '../hooks/useMediaQuery';
import { routeHref, type View } from '../lib/route';

const data = plan as unknown as PlanData;

export function Info({ view }: { view: View<'info'> }) {
  const isDesk = useIsDesk();
  const tabs = (
    <Segmented
      label="Vista de info"
      value={view}
      options={[
        { key: 'suplementos', label: 'Suplementos', href: routeHref('info') },
        { key: 'reglas', label: 'Reglas', href: routeHref('info', 'reglas') },
      ]}
    />
  );
  if (view === 'reglas') return <Rules tabs={tabs} />;
  return isDesk ? <SupplementsShelf tabs={tabs} /> : <Supplements tabs={tabs} />;
}

function Supplements({ tabs }: { tabs: React.ReactNode }) {
  const [selected, setSelected] = useState(0);
  const [routineOpen, setRoutineOpen] = useState(false);
  const sup = data.supplements[selected];
  const [lead, ...rows] = sup.rows;
  const routine = data.suplRules[0];

  return (
    <div className="flex h-full flex-col gap-2.5 land:grid land:grid-cols-2 land:gap-3">
      <div className="flex min-h-0 flex-[6] flex-col gap-2.5">
        {tabs}
        <Panel className="flex min-h-[240px] flex-1 flex-col p-4">
          <h1 className="display shrink-0 text-[21px] short:hidden">Tu pedido Myprotein</h1>
          <div className="mt-2 grid min-h-[72px] flex-1 grid-cols-5 grid-rows-1 gap-1.5 border-b-[6px] border-onpanel">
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
          <div key={selected} className="stagger-in mt-3 shrink-0 short:mt-2" aria-live="polite">
            <h2 className="display text-[21px]">{sup.name}</h2>
            <p className="mt-0.5 text-[14px] short:hidden">{sup.brand}</p>
            <p className="mt-2 text-[14px] font-semibold">{lead.key}</p>
            <p className="display text-[19px] text-balance">{lead.val}</p>
          </div>
        </Panel>
      </div>

      <div className="flex min-h-0 min-w-0 flex-[5] flex-col gap-2.5 tab:flex-row">
        <Card title="Detalles" className="flex-[5]">
          <dl key={selected} className="flex flex-1 flex-col">
            {rows.map((row, i) => (
              <div
                key={i}
                className="grid flex-1 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-4 border-b border-border py-1 text-[15px] leading-snug last:border-b-0 short:py-1 short:text-[14px]"
              >
                <dt className="text-sub">{row.key}</dt>
                <dd className="font-semibold">{row.val}</dd>
              </div>
            ))}
          </dl>
        </Card>
        {routine && (
          <>
            <Card title="Cada día" className="hidden flex-[4] tab:flex">
              <RuleList rules={routine} />
            </Card>
            <button
              type="button"
              onClick={() => setRoutineOpen(true)}
              className="flex min-h-[52px] shrink-0 items-center justify-between rounded-full bg-surface2 px-5 text-[15px] font-bold hover:bg-surface3 tab:hidden"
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

/** Desktop: the five products on one shelf, each with its details underneath. */
function SupplementsShelf({ tabs }: { tabs: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="grid shrink-0 grid-cols-[minmax(300px,27%)_minmax(0,1fr)] items-center gap-5">
        {tabs}
        <h1 className="display text-[26px] roomy:text-[32px]">Tu pedido Myprotein</h1>
      </div>

      <Panel className="flex min-h-[150px] flex-1 flex-col px-3 pt-4 pb-3">
        <div className="stagger-in grid min-h-0 flex-1 grid-cols-5 grid-rows-1 gap-3 border-b-[6px] border-onpanel">
          {data.supplements.map((s) => (
            <div key={s.name} className="flex min-h-0 items-end gap-3">
              <Product emoji={s.icon} className="h-full w-full low:w-[36%] low:shrink-0" />
              {/* On low laptops the name goes beside the product, to leave it some height. */}
              <SupplementName supplement={s} className="hidden pb-2 low:block" />
            </div>
          ))}
        </div>
        <div className="mt-3 grid shrink-0 grid-cols-5 gap-3 low:hidden">
          {data.supplements.map((s) => (
            <SupplementName key={s.name} supplement={s} className="px-2" />
          ))}
        </div>
      </Panel>

      <div className="grid shrink-0 grid-cols-5 gap-3">
        {data.supplements.map((s) => (
          <dl key={s.name} className="flex min-w-0 flex-col gap-2 rounded-card bg-surface px-4 py-3 roomy:gap-3 roomy:px-5 roomy:py-4">
            {s.rows.slice(1).map((row) => (
              <div key={row.key}>
                <dt className="text-[13px] leading-tight text-sub">{row.key}</dt>
                <dd className="text-[14px] leading-tight font-semibold roomy:text-[15px]">{row.val}</dd>
              </div>
            ))}
          </dl>
        ))}
      </div>

      <section aria-label="Cada día" className="shrink-0 rounded-card bg-surface px-5 py-1.5">
        <RuleList rules={data.suplRules[0]} inline />
      </section>
    </div>
  );
}

function SupplementName({ supplement, className }: { supplement: Supplement; className: string }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <h2 className="display text-[15px] roomy:text-[20px]">{supplement.name}</h2>
      <p className="mt-1 text-[13px] leading-tight roomy:text-[14px]">{supplement.rows[0].val}</p>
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
