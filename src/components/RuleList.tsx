import type { RuleItem } from '../types/plan';
import { PlanIcon } from './PlanIcon';

export function RuleList({ rules }: { rules: RuleItem[] }) {
  return (
    <ul className="rounded-card bg-surface px-4 py-1.5">
      {rules.map((r, i) => (
        <li key={i} className="flex items-start gap-3.5 border-b border-border py-3.5 last:border-b-0">
          <span
            className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
              r.no ? 'bg-red-bg text-red' : r.ok ? 'bg-green-bg text-green' : 'bg-surface3 text-text'
            }`}
          >
            <PlanIcon emoji={r.icon} className="size-[18px]" />
          </span>
          <div
            className="rich pt-1 text-[15px] leading-relaxed text-sub"
            dangerouslySetInnerHTML={{ __html: r.html }}
          />
        </li>
      ))}
    </ul>
  );
}
