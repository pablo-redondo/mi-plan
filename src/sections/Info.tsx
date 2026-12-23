import { useState } from 'react';
import plan from '../data/plan.json';
import type { PlanData } from '../types/plan';
import { Product } from '../components/art/Product';
import { Panel, SplitLayout } from '../components/Panel';
import { RuleList } from '../components/RuleList';
import { SectionLabel } from '../components/SectionLabel';
import { Segmented } from '../components/Segmented';

const data = plan as unknown as PlanData;

type View = 'suplementos' | 'reglas';

export function Info() {
  const [view, setView] = useState<View>('suplementos');

  return (
    <>
      <Segmented
        label="Vista de info"
        value={view}
        onChange={setView}
        options={[
          { key: 'suplementos', label: 'Suplementos' },
          { key: 'reglas', label: 'Reglas' },
        ]}
      />
      {view === 'suplementos' ? <Supplements /> : <Rules />}
    </>
  );
}

function Supplements() {
  const [selected, setSelected] = useState(0);
  const sup = data.supplements[selected];
  const [lead, ...rows] = sup.rows;

  return (
    <SplitLayout
      aside={
        <Panel className="px-4 pt-5 pb-6">
          <h1 className="display px-1 text-[28px] wide:text-[32px]">Tu pedido Myprotein</h1>
          <p className="mt-1 px-1 text-[15px]">Toca un producto para ver cómo tomarlo.</p>
          <div className="mt-4 grid grid-cols-5 gap-1.5 border-b-[6px] border-onpanel">
            {data.supplements.map((s, i) => (
              <button
                key={i}
                type="button"
                aria-label={s.name}
                aria-pressed={i === selected}
                onClick={() => setSelected(i)}
                className={`flex items-end pt-4 transition-[opacity,transform] duration-300 ease-out-expo ${
                  i === selected ? '' : 'opacity-55 hover:opacity-80'
                }`}
              >
                <Product
                  emoji={s.icon}
                  className={`w-full origin-bottom transition-transform duration-300 ease-out-expo ${i === selected ? 'scale-108' : 'scale-92'}`}
                />
              </button>
            ))}
          </div>

          <div key={selected} className="stagger-in mt-5 px-1" aria-live="polite">
            <h2 className="display text-[24px]">{sup.name}</h2>
            <p className="mt-1 text-[15px]">{sup.brand}</p>
            <p className="mt-4 text-[14px] font-semibold">{lead.key}</p>
            <p className="display text-[26px] text-balance">{lead.val}</p>
          </div>
        </Panel>
      }
    >
      <SectionLabel>Detalles</SectionLabel>
      <dl key={selected} className="rounded-card bg-surface px-4 py-1.5 wide:px-6">
        {rows.map((row, i) => (
          <div
            key={i}
            className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b border-border py-3.5 text-[15px] leading-snug last:border-b-0"
          >
            <dt className="text-sub">{row.key}</dt>
            <dd className="font-semibold">{row.val}</dd>
          </div>
        ))}
      </dl>

      {data.suplRules[0] && (
        <>
          <SectionLabel>Rutina diaria de suplementos</SectionLabel>
          <RuleList rules={data.suplRules[0]} />
        </>
      )}
    </SplitLayout>
  );
}

function Rules() {
  const always = data.reglas.inamovibles.filter((r) => !r.no);
  const never = data.reglas.inamovibles.filter((r) => r.no);

  return (
    <div className="grid items-start gap-x-6 gap-y-9 split:grid-cols-2 wide:gap-x-10">
      <div>
        <h1 className="display mb-4 text-[30px] wide:text-[38px]">Las reglas inamovibles</h1>
        <SectionLabel>Siempre</SectionLabel>
        <RuleList rules={always} />
        <SectionLabel>Nunca</SectionLabel>
        <RuleList rules={never} />
      </div>
      <div>
        <SectionLabel>Cómo medir el progreso</SectionLabel>
        <RuleList rules={data.reglas.progreso} />
        <SectionLabel>Tuppers rápidos para el turno</SectionLabel>
        <RuleList rules={data.reglas.tuppers} />
      </div>
    </div>
  );
}
