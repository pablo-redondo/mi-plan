import type { ReactNode } from 'react';

/** Neutral block with an optional title. Its body stretches to the height the layout gives it. */
export function Card({
  title,
  action,
  children,
  className = '',
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-label={title}
      className={`@container flex min-h-0 min-w-0 flex-col rounded-card bg-surface px-4 py-3.5 desk:px-5 desk:py-4 ${className}`}
    >
      {title && (
        <div className="mb-1 flex shrink-0 items-center justify-between gap-3">
          <h2 className="display text-[18px]">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
