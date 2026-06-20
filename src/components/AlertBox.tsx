const VARIANTS: Record<string, string> = {
  'alert-amber': 'bg-amber-bg text-amber border-amber/20',
  'alert-green': 'bg-green-bg text-green border-green/20',
  'alert-blue': 'bg-blue-bg text-blue border-blue/20',
  'alert-purple': 'bg-purple-bg text-purple border-purple/20',
  'alert-accent': 'bg-accent-dim text-accent border-accent/20',
};

export function AlertBox({ variant, children }: { variant: string; children: React.ReactNode }) {
  const classes = VARIANTS[variant] ?? VARIANTS['alert-blue'];
  return (
    <div className={`rounded-[10px] px-3.5 py-2.5 text-[13px] leading-relaxed mb-3 border ${classes}`}>
      {children}
    </div>
  );
}
