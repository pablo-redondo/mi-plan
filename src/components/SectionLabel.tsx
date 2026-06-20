export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[11px] font-semibold text-sub uppercase tracking-wider mt-5 mb-2.5 first:mt-1">
      {children}
    </div>
  );
}
