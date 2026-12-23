import { useState } from 'react';
import type { FreeBlock } from '../types/plan';
import { Collapse } from './Collapse';
import { Icon } from './Icon';
import { PlanIcon } from './PlanIcon';

export function FreeBlockCard({ block }: { block: FreeBlock }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`mb-2.5 overflow-hidden rounded-card transition-colors ${open ? 'bg-surface2' : 'bg-surface hover:bg-surface2'}`}>
      <button
        type="button"
        aria-expanded={open}
        className="flex min-h-[76px] w-full items-center gap-4 rounded-card px-4 py-3.5 text-left -outline-offset-2"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface3">
          <PlanIcon emoji={block.icon} className="size-[22px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[17px] leading-snug font-bold">{block.title}</span>
          <span className="mt-0.5 block text-[14px] leading-snug text-sub">{block.tag}</span>
        </span>
        <Icon
          name="chevron"
          className={`size-5 text-sub transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <Collapse open={open}>
        <ul className="flex flex-col gap-4 px-4 pt-1 pb-5">
          {block.rows.map((row, i) => (
            <li key={i} className="flex items-start gap-4">
              <span className="flex w-11 shrink-0 justify-center pt-0.5 text-accent">
                <PlanIcon emoji={row.icon} />
              </span>
              <div className="rich text-[15px] leading-relaxed text-sub" dangerouslySetInnerHTML={{ __html: row.html }} />
            </li>
          ))}
        </ul>
      </Collapse>
    </div>
  );
}
