const DAY = 24 * 60;

/** Minutes since midnight of the first "HH:MM" in a string, or null if there is none. */
export function parseTime(text: string): number | null {
  const m = text.match(/(\d{1,2}):(\d{2})/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/** Minutes from `from` until `to`, going forward around the clock. */
export function minutesUntil(from: number, to: number): number {
  return (((to - from) % DAY) + DAY) % DAY;
}

export function isNightTime(date: Date): boolean {
  const h = date.getHours();
  return h >= 22 || h < 7;
}

/** "2 h 10 min", "45 min", "3 h". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Splits "~08:00 · Al despertar" into its hour and its context. */
export function splitMealTime(time: string): { hour: string; context: string } {
  const [first, ...rest] = time.split(' · ');
  return { hour: first.match(/\d{1,2}:\d{2}/)?.[0] ?? first, context: rest.join(' · ') };
}

export type MealState = 'past' | 'next' | 'upcoming';

/**
 * State of each meal given the current time. The day starts at the first meal,
 * not at midnight: on night shift that's ~15:30, so the 03:30 snack is still
 * ahead at 23:00. After the last meal everything resets to the first one.
 */
export function mealStates(times: number[], now: number): { states: MealState[]; next: number; inMinutes: number } {
  const start = times[0] ?? 0;
  const elapsed = minutesUntil(start, now);
  const found = times.findIndex((t) => minutesUntil(start, t) >= elapsed);
  const next = found === -1 ? 0 : found;
  return {
    states: times.map((_, i) => (i === next ? 'next' : found === -1 || i < next ? 'past' : 'upcoming')),
    next,
    inMinutes: minutesUntil(now, times[next] ?? now),
  };
}

/** Point at `minutes` on a 24h dial of radius `r` centred at `c`, with noon at the top. */
export function dialPoint(minutes: number, r: number, c: number): { x: number; y: number } {
  const a = (minutes / DAY) * 2 * Math.PI - Math.PI;
  return { x: c + r * Math.sin(a), y: c - r * Math.cos(a) };
}

/** SVG arc between two times. `reverse` draws it backwards, so text on it reads upright. */
export function dialArc(start: number, end: number, r: number, c: number, reverse = false): string {
  const large = minutesUntil(start, end) > DAY / 2 ? 1 : 0;
  const a = dialPoint(reverse ? end : start, r, c);
  const b = dialPoint(reverse ? start : end, r, c);
  return `M${a.x} ${a.y}A${r} ${r} 0 ${large} ${reverse ? 0 : 1} ${b.x} ${b.y}`;
}
