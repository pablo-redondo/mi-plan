import { useState } from 'react';
import type { FreeBlock } from '../types/plan';
import { parseStyle } from '../lib/parseStyle';

export function FreeBlockCard({ block }: { block: FreeBlock }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-surface border border-border rounded-2xl mb-2.5 overflow-hidden">
      <button
        type="button"
        aria-expanded={open}
        className="w-full flex items-center gap-2.5 px-[15px] py-[13px] text-left cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-accent"
        onClick={() => setOpen((o) => !o)}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0"
          style={parseStyle(block.iconStyle)}
        >
          {block.icon}
        </div>
        <div className="flex-1">
          <div className="text-[11px] font-semibold text-sub mb-0.5">{block.tag}</div>
          <div className="text-[13px] font-semibold text-text">{block.title}</div>
        </div>
        <span className={`text-sub2 text-xs transition-transform ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>
      {open && (
        <div className="px-[15px] pb-3.5">
          {block.rows.map((row, i) => (
            <div key={i} className="flex gap-2.5 py-2 border-b border-border last:border-b-0 items-start">
              <div
                className="w-[22px] h-[22px] rounded-md flex items-center justify-center text-xs flex-shrink-0 mt-px"
                style={parseStyle(row.iconStyle)}
              >
                {row.icon}
              </div>
              <div className="text-[13px] leading-relaxed text-sub" dangerouslySetInnerHTML={{ __html: row.html }} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
