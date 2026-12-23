import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { parseRoute, routeDirection, type Route } from '../lib/route';

/**
 * The screen in the address bar. Links just change the hash, so the back
 * button, bookmarks and shared links work without a routing library.
 * Changes run inside a view transition where the browser has them.
 */
export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(location.hash));
  const current = useRef(route);

  useEffect(() => {
    function onHashChange() {
      const next = parseRoute(location.hash);
      const direction = routeDirection(current.current, next);
      if (direction === 0) return;
      current.current = next;

      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!document.startViewTransition || still) {
        setRoute(next);
        return;
      }
      document.documentElement.style.setProperty('--nav-direction', String(direction));
      const transition = document.startViewTransition(() => flushSync(() => setRoute(next)));
      // Rejects when a quicker second tap skips it; the screen has changed anyway.
      transition.ready.catch(() => {});
    }
    addEventListener('hashchange', onHashChange);
    return () => removeEventListener('hashchange', onHashChange);
  }, []);

  return route;
}
