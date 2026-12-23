import type { Macro } from '../types/plan';

const KCAL_PER_GRAM = [4, 4, 9]; // protein, carbs, fat
const FILLS = ['bg-accent', 'bg-text', 'bg-sub2'];

/** Daily target: calories as the headline, then what the three macros weigh in energy. */
export function MacroSummary({ macros }: { macros: Macro[] }) {
  const [kcal, ...grams] = macros;
  return (
    <div className="mb-3 rounded-card bg-surface p-5">
      <div className="flex flex-wrap items-baseline gap-x-2.5">
        <span className="display text-[52px] tabular-nums">{kcal.val}</span>
        <span className="text-[16px] font-medium text-sub">{kcal.unit}</span>
      </div>

      <div className="mt-4 flex h-3.5 gap-[3px]" aria-hidden="true">
        {grams.map((m, i) => (
          <div
            key={m.label}
            title={`${m.label}: ${m.val}`}
            className={`first:rounded-l-full last:rounded-r-full ${FILLS[i]}`}
            style={{ flexGrow: parseInt(m.val, 10) * KCAL_PER_GRAM[i], flexBasis: 0 }}
          />
        ))}
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-3">
        {grams.map((m, i) => (
          <div key={m.label}>
            <dt className="flex items-center gap-1.5 text-[14px] text-sub">
              <span aria-hidden="true" className={`size-2.5 rounded-[3px] ${FILLS[i]}`} />
              {m.label}
            </dt>
            <dd className="num mt-0.5 text-[28px] leading-tight">{m.val}</dd>
            <dd className="text-[13px] leading-snug text-sub">{m.unit}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
