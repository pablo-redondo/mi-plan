import type { ReactNode } from 'react';

/** Big coloured hero block that opens each section. Lime by day, dark at night (see index.css). */
export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[28px] bg-panel text-onpanel transition-colors duration-700 ${className}`}
    >
      {children}
    </div>
  );
}

/** Hero panel beside the content from tablet up; stacked on phones. */
export function SplitLayout({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    <div className="split:grid split:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] split:items-start split:gap-6 wide:grid-cols-[min(430px,44%)_minmax(0,1fr)] wide:gap-8">
      <div className="mb-6 tall:sticky tall:top-1 tall:wide:top-8 split:mb-0">{aside}</div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
