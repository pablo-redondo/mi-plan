import { useSyncExternalStore } from 'react';

// These repeat the custom variants in index.css; keep them in step.
const DESK = '(min-width: 1000px) and (min-height: 560px)';
const TAB_OR_DESK = '(min-width: 640px) and (min-height: 560px)';

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => matchMedia(query).matches,
  );
}

/** `desk:` — details sit beside the list instead of in a sheet. */
export const useIsDesk = () => useMediaQuery(DESK);

/** `tab:` or `desk:` — three columns fit side by side. */
export const useHasColumns = () => useMediaQuery(TAB_OR_DESK);
