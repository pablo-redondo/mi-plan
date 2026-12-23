import type { ReactNode } from 'react';

/**
 * Big coloured hero block that opens each section. Lime by day, dark at night (see index.css).
 * Only one visible per screen: it morphs into the next section's.
 */
export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`hero relative overflow-hidden rounded-[28px] bg-panel text-onpanel transition-colors duration-700 ${className}`}
    >
      {children}
    </div>
  );
}
