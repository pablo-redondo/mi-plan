export function AlertBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded bg-surface2 border-l-2 border-y border-r border-accent/50 border-y-border border-r-border px-3.5 py-2.5 text-[13px] leading-relaxed mb-3 text-sub">
      {children}
    </div>
  );
}
