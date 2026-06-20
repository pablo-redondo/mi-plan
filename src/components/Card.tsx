import type { ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-surface border border-border rounded-2xl p-3.5 px-4 mb-2.5 ${className}`}>
      {children}
    </div>
  );
}
