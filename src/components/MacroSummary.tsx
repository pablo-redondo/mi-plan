import type { Macro } from '../types/plan';

const KCAL_PER_GRAM = [4, 4, 9]; // protein, carbs, fat
const FILLS = ['bg-accent', 'bg-text', 'bg-sub2'];

/** Daily target in one strip: calories, what each macro weighs in energy, and the grams. */
export function MacroSummary({ macros }: { macros: Macro[] }) {
  const [kcal, ...grams] = macros;
  return (
    <section aria-label="Objetivo del día" className="shrink-0 rounded-card bg-surface px-4 py-3 short:py-2">
      <div className="flex items-end justify-between gap-4">
        <div className="shrink-0">
          <div className="display text-[24px] tabular-nums min-[360px]:text-[28px] short:text-[22px] roomy:text-[34px]">{kcal.val}</div>
          <div className="mt-0.5 text-[13px] text-sub">{kcal.unit}</div>
        </div>
        <dl className="flex gap-3 min-[360px]:gap-4 roomy:gap-5">
          {grams.map((m, i) => (
            <div key={m.label} title={m.unit}>
              <dd className="num text-[18px] min-[360px]:text-[20px] roomy:text-[24px] leading-tight">{m.val}</dd>
              <dt className="flex items-center gap-1 text-[13px] text-sub">
                <span aria-hidden="true" className={`size-2 rounded-[2px] ${FILLS[i]}`} />
                {m.label}
              </dt>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-2.5 flex h-2 short:hidden gap-[3px]" aria-hidden="true">
        {grams.map((m, i) => (
          <div
            key={m.label}
            className={`first:rounded-l-full last:rounded-r-full ${FILLS[i]}`}
            style={{ flexGrow: parseInt(m.val, 10) * KCAL_PER_GRAM[i], flexBasis: 0 }}
          />
        ))}
      </div>
    </section>
  );
}
