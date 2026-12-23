// One stroke icon set for the whole app, on a 24px grid.
const PATHS = {
  utensils: <path d="M5 3v5a3 3 0 0 0 6 0V3M8 3v18M19 21v-7h-3.5V8c0-2.8 1.3-4.6 3.5-5v11" />,
  dumbbell: <path d="M8.5 12h7M8.5 6v12M5 8v8M2.5 10.5v3M15.5 6v12M19 8v8M21.5 10.5v3" />,
  capsule: <path d="M10.2 20.2 20.2 10.2a4.5 4.5 0 0 0-6.4-6.4L3.8 13.8a4.5 4.5 0 0 0 6.4 6.4ZM8.8 8.8l6.4 6.4" />,
  basket: <path d="M3 10h18l-2 10H5L3 10ZM7.5 10 11 3M16.5 10 13 3M9.5 13.5v3M14.5 13.5v3" />,
  sunset: <path d="M3 18h18M7 21.5h10M6.5 18a5.5 5.5 0 0 1 11 0M12 3v6M9.5 6.8 12 9.2l2.5-2.4M4 11l1.5 1.2M20 11l-1.5 1.2" />,
  sunrise: <path d="M3 18h18M7 21.5h10M6.5 18a5.5 5.5 0 0 1 11 0M12 9V3M9.5 5.2 12 2.8l2.5 2.4M4 11l1.5 1.2M20 11l-1.5 1.2" />,
  moon: <path d="M20 14.2A8.5 8.5 0 1 1 9.8 4a7 7 0 0 0 10.2 10.2Z" />,
  bolt: <path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8Z" />,
  sun: <path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />,
  chevron: <path d="m6 9.5 6 6 6-6" />,
  arrow: <path d="M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5" />,
  check: <path d="m4.5 12.5 5 5 10-11" />,
  cross: <path d="m6 6 12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  star: <path d="m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1L7.6 14 3 9.6l6.3-.8L12 3Z" />,
  clock: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.5 2" />,
  camera: <path d="M3 8h4l1.8-3h6.4L17 8h4v12H3V8ZM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />,
  scale: <path d="M4 4h16v16H4V4ZM7.5 10.5a6 6 0 0 1 9 0l-2.8 2.3h-3.4l-2.8-2.3ZM12 12.5l1.2-3" />,
  ruler: <path d="M2.5 8h19v8h-19V8ZM6.5 8v3M10.2 8v4M13.9 8v3M17.6 8v4" />,
  tupper: <path d="M2.5 7.5h19v3h-19v-3ZM4 10.5h16L18.5 19h-13L4 10.5ZM9 14h6" />,
  egg: <path d="M12 21c3.9 0 6.5-2.8 6.5-6.7C18.5 9.5 15.3 3 12 3S5.5 9.5 5.5 14.3C5.5 18.2 8.1 21 12 21Z" />,
  milk: <path d="M8 3h8v3l2.5 4.5V21h-13V10.5L8 6V3ZM8 6h8M5.5 13h13" />,
  jar: <path d="M7 3h10v4H7V3ZM7 7c-1.5 1-2 2-2 3.5V18a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-7.5C19 9 18.5 8 17 7M5 12h14M5 17h14" />,
  copy: <path d="M9 9h11v11H9V9ZM15 9V4H4v11h5" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />,
  download: <path d="M12 4v11M7 10.5l5 5 5-5M4 20h16" />,
  upload: <path d="M12 15.5V4.5M7 9l5-5 5 5M4 20h16" />,
  trophy: <path d="M7 4h10v6a5 5 0 0 1-10 0V4ZM7 6H3.5c0 3 1.2 5 3.8 5.3M17 6h3.5c0 3-1.2 5-3.8 5.3M12 15v3M8 20.5h8M9.5 20.5 10 18h4l.5 2.5" />,
  spark: <path d="M12 3c.8 5.2 3.8 8.2 9 9-5.2.8-8.2 3.8-9 9-.8-5.2-3.8-8.2-9-9 5.2-.8 8.2-3.8 9-9Z" />,
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = 'size-6' }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 fill-none stroke-current ${className}`}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}
