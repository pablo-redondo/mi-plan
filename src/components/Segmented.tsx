/** The views of a section, as links with a sliding marker. */
export function Segmented({
  value,
  options,
  label,
}: {
  value: string;
  options: { key: string; label: string; href: string }[];
  label: string;
}) {
  const index = options.findIndex((o) => o.key === value);
  return (
    <nav aria-label={label} className="relative grid shrink-0 auto-cols-fr grid-flow-col rounded-full bg-surface2 p-1">
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 rounded-full bg-text transition-transform duration-400 ease-out-expo motion-reduce:transition-none"
        style={{ width: `calc((100% - 8px) / ${options.length})`, transform: `translateX(${index * 100}%)` }}
      />
      {options.map((o) => (
        <a
          key={o.key}
          href={o.href}
          aria-current={o.key === value ? 'page' : undefined}
          className={`relative flex min-h-11 items-center justify-center rounded-full px-2 text-[15px] land:px-1 land:text-[13px] font-semibold transition-colors ${
            o.key === value ? 'text-bg' : 'text-sub hover:text-text'
          }`}
        >
          {o.label}
        </a>
      ))}
    </nav>
  );
}
