import plan from '../data/plan.json';
import type { PlanData } from '../types/plan';
import { SectionLabel } from '../components/SectionLabel';
import { RuleList } from '../components/RuleList';
import { parseStyle } from '../lib/parseStyle';

const data = plan as unknown as PlanData;

export function Suplementos() {
  return (
    <div className="p-4">
      <SectionLabel>Tu pedido Myprotein</SectionLabel>
      {data.supplements.map((sup, i) => (
        <div key={i} className="bg-surface border border-border rounded-2xl p-3.5 px-4 mb-2.5">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-[22px] flex-shrink-0"
              style={parseStyle(sup.iconStyle)}
            >
              {sup.icon}
            </div>
            <div>
              <div className="text-[15px] font-bold text-text">{sup.name}</div>
              <div className="text-xs text-sub mt-0.5">{sup.brand}</div>
            </div>
          </div>
          {sup.rows.map((row, ri) => (
            <div key={ri} className="flex justify-between items-start gap-3 py-[7px] border-b border-border last:border-b-0 text-[13px]">
              <span className="text-sub flex-shrink-0">{row.key}</span>
              <span className="font-semibold text-right text-text">{row.val}</span>
            </div>
          ))}
        </div>
      ))}

      {data.suplRules[0] && (
        <>
          <SectionLabel>Rutina diaria de suplementos</SectionLabel>
          <RuleList rules={data.suplRules[0]} />
        </>
      )}
    </div>
  );
}
