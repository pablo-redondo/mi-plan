/** Every screen of the app, by section. The first view of each is its default. */
export const VIEWS = {
  nutricion: [''],
  gym: ['rutina', 'calendario', 'diario'],
  info: ['suplementos', 'reglas'],
  compra: [''],
} as const;

export type SectionKey = keyof typeof VIEWS;
export type View<S extends SectionKey> = (typeof VIEWS)[S][number];
export type Route = { [S in SectionKey]: { section: S; view: View<S> } }[SectionKey];

const SECTION_KEYS = Object.keys(VIEWS) as SectionKey[];

/** "#/gym/diario" → gym, diario. Anything unknown falls back to the closest screen that exists. */
export function parseRoute(hash: string): Route {
  const [first = '', second = ''] = hash.replace(/^#\/?/, '').split('/');
  const section = SECTION_KEYS.find((s) => s === first) ?? 'nutricion';
  const views: readonly string[] = VIEWS[section];
  return { section, view: views.includes(second) ? second : views[0] } as Route;
}

export function routeHref(section: SectionKey, view = ''): string {
  return `#/${section}${view && view !== VIEWS[section][0] ? `/${view}` : ''}`;
}

/** Whether going from one screen to another moves right (1), left (-1) or stays (0), as laid out in the menus. */
export function routeDirection(from: Route, to: Route): number {
  const position = (r: Route) =>
    SECTION_KEYS.indexOf(r.section) * 10 + (VIEWS[r.section] as readonly string[]).indexOf(r.view);
  return Math.sign(position(to) - position(from));
}
