/** Paper bag with the week's shopping sticking out, in the panel's two inks. */
export function GroceryBag({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
      {/* Baguette */}
      <g transform="rotate(-20 78 90)">
        <rect x="60" y="6" width="36" height="150" rx="18" fill="currentColor" />
        <g className="stroke-panel" strokeWidth="5" strokeLinecap="round">
          <path d="M70 34l16-9M70 56l16-9M70 78l16-9" />
        </g>
      </g>
      {/* Leaves */}
      <g fill="currentColor">
        <path d="M118 112C96 84 92 50 108 22c18 24 24 56 14 90Z" />
        <path d="M122 112c0-34 12-62 36-80 8 30-2 62-28 82Z" />
      </g>
      <g className="stroke-panel" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M118 104C110 82 107 62 108 42M130 104c4-22 12-40 22-54" />
      </g>
      {/* Milk carton */}
      <g transform="rotate(9 172 90)">
        <path d="M152 58l10-20h26l10 20v80h-46V58Z" fill="currentColor" />
        <path d="M152 60h46" className="stroke-panel" strokeWidth="4" />
        <rect x="160" y="28" width="30" height="8" rx="2" fill="currentColor" />
        <path d="M175 72c7 9 10 13 10 18a10 10 0 0 1-20 0c0-5 3-9 10-18Z" className="fill-panel" />
      </g>
      {/* Bag: front face, then the fold in shade */}
      <path d="M30 104h166l-8 116H38L30 104Z" className="fill-panel" />
      <path d="M34 108l11-7 11 7 11-7 11 7 11-7 11 7 11-7 11 7 11-7 11 7 11-7 11 7 11-7 7 7-8 112H42L34 108Z" fill="currentColor" />
      <path d="M158 122l8 98h20l6-108-34 10Z" className="fill-panel" opacity="0.22" />
      <path d="M78 150a34 30 0 0 0 58 0" fill="none" className="stroke-panel" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
