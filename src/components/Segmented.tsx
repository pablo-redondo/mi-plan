export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { key: T; label: string }[];
  onChange: (key: T) => void;
  label: string;
}) {
  const index = options.findIndex((o) => o.key === value);
  return (
    <div
      role="group"
      aria-label={label}
      className="relative grid shrink-0 auto-cols-fr grid-flow-col rounded-full bg-surface2 p-1"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 rounded-full bg-text transition-transform duration-400 ease-out-expo motion-reduce:transition-none"
        style={{ width: `calc((100% - 8px) / ${options.length})`, transform: `translateX(${index * 100}%)` }}
      />
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          aria-pressed={o.key === value}
          onClick={() => onChange(o.key)}
          className={`relative min-h-11 rounded-full px-2 text-[15px] land:px-1 land:text-[13px] font-semibold transition-colors ${
            o.key === value ? 'text-bg' : 'text-sub hover:text-text'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
