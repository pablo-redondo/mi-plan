export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-[11px] font-mono font-semibold text-sub uppercase tracking-[0.12em] mt-5 mb-2.5 first:mt-1">
      <span className="w-2 h-px bg-sub2" />
      {children}
    </div>
  );
}
