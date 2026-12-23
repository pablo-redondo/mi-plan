import type { RuleItem } from '../types/plan';
import { PlanIcon } from './PlanIcon';

export function RuleList({ rules }: { rules: RuleItem[] }) {
  return (
    <ul className="flex flex-1 flex-col land:grid land:grid-cols-2 land:gap-x-8">
      {rules.map((r, i) => (
        <li key={i} className="flex flex-1 items-center gap-3 border-b border-border py-2 last:border-b-0 short:py-1">
          <span
            className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
              r.no ? 'bg-red-bg text-red' : r.ok ? 'bg-green-bg text-green' : 'bg-surface3 text-text'
            }`}
          >
            <PlanIcon emoji={r.icon} className="size-[18px]" />
          </span>
          <div className="rich text-[15px] leading-snug text-sub short:text-[14px] roomy:text-[17px]" dangerouslySetInnerHTML={{ __html: r.html }} />
        </li>
      ))}
    </ul>
  );
}
