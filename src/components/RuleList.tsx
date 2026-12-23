import type { RuleItem } from '../types/plan';
import { PlanIcon } from './PlanIcon';

/** Rules as rows that share out the height, or side by side when `inline`. */
export function RuleList({ rules, inline = false }: { rules: RuleItem[]; inline?: boolean }) {
  return (
    <ul className={inline ? 'grid grid-cols-4 gap-x-6' : 'flex flex-1 flex-col land:grid land:grid-cols-2 land:gap-x-8'}>
      {rules.map((r, i) => (
        <li
          key={i}
          className={`flex flex-1 items-center gap-3 py-2 short:py-1 ${inline ? '' : 'border-b border-border last:border-b-0'}`}
        >
          <span
            className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
              r.no ? 'bg-red-bg text-red' : r.ok ? 'bg-green-bg text-green' : 'bg-surface3 text-text'
            }`}
          >
            <PlanIcon emoji={r.icon} className="size-[18px]" />
          </span>
          <div
            className={`rich leading-snug text-sub short:text-[14px] ${inline ? 'text-[14px]' : 'text-[15px] roomy:text-[17px]'}`}
            dangerouslySetInnerHTML={{ __html: r.html }} />
        </li>
      ))}
    </ul>
  );
}
