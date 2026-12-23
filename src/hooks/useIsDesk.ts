import { useSyncExternalStore } from 'react';

// Same query as the `desk` variant in index.css.
const QUERY = '(min-width: 1000px) and (min-height: 560px)';

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

/** True when details have a pane of their own beside the list, instead of opening in a sheet. */
export function useIsDesk(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches);
}
