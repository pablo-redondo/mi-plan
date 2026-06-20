import type { RuleItem } from '../types/plan';
import { parseStyle } from '../lib/parseStyle';

export function RuleList({ rules }: { rules: RuleItem[] }) {
  return (
    <div className="bg-surface border border-border rounded-2xl p-3.5 px-4 mb-2.5">
      {rules.map((r, i) => (
        <div key={i} className="flex gap-2.5 items-start py-2.5 border-b border-border last:border-b-0 text-[13px] leading-relaxed text-sub">
          <div
            className={`w-[22px] h-[22px] rounded-md flex items-center justify-center flex-shrink-0 mt-px text-xs ${
              r.ok ? 'bg-green-bg' : r.no ? 'bg-red-bg' : ''
            }`}
            style={!r.ok && !r.no ? parseStyle(r.iconStyle) : undefined}
          >
            {r.icon}
          </div>
          <div className="[&>strong]:text-text" dangerouslySetInnerHTML={{ __html: r.html }} />
        </div>
      ))}
    </div>
  );
}
