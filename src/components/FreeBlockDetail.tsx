import type { FreeBlock } from '../types/plan';
import { PlanIcon } from './PlanIcon';

/** What to do in one kind of days off. */
export function FreeBlockDetail({ block }: { block: FreeBlock }) {
  return (
    <div className="flex flex-1 flex-col">
      <p className="mb-3 text-[14px] text-sub">{block.tag}</p>
      <ul className="flex flex-col gap-3 desk:flex-1 desk:gap-0">
        {block.rows.map((row, i) => (
          <li key={i} className="flex items-start gap-3.5 desk:flex-1 desk:items-center desk:border-b desk:border-surface3 desk:py-2 desk:last:border-b-0">
            <span className="mt-0.5 text-accent desk:mt-0">
              <PlanIcon emoji={row.icon} />
            </span>
            <div className="rich text-[15px] leading-normal text-sub roomy:text-[18px]" dangerouslySetInnerHTML={{ __html: row.html }} />
          </li>
        ))}
      </ul>
    </div>
  );
}
