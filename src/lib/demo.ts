import { EXERCISES, type DayKey, type Session } from '../types/diary';

const DAYS: DayKey[] = ['LEGS', 'PULL', 'PUSH'];
const SESSIONS = 18;

/** Starting weight and usual jump, in kg, of each exercise in the made-up diary. */
const LOADS: Record<string, [start: number, step: number]> = {
  push_banca_plano: [60, 2.5],
  push_banca_incl: [20, 2],
  push_militar: [35, 2.5],
  push_fondos: [0, 2.5],
  push_elev_lat: [8, 1],
  push_triceps: [20, 2.5],
  pull_dominadas: [0, 2.5],
  pull_remo_barra: [55, 2.5],
  pull_remo_polea: [50, 2.5],
  pull_face_pulls: [15, 1.5],
  pull_curl_barra: [25, 2.5],
  pull_curl_martillo: [12, 1],
  legs_sentadilla: [70, 5],
  legs_pmd_rumano: [60, 5],
  legs_prensa: [120, 10],
  legs_zancadas: [14, 2],
  legs_ext_cuad: [40, 5],
  legs_curl_fem: [35, 2.5],
};

/** How many jumps have been made by each week: progress with a stall and a step back, like a real one. */
const JUMPS = [0, 1, 2, 2, 1, 3];

/**
 * A made-up diary of six weeks ending yesterday, newest first, so someone
 * trying the app can see the history and the charts. It's never saved.
 */
export function demoSessions(now: Date): Session[] {
  return Array.from({ length: SESSIONS }, (_, i) => {
    const day = DAYS[i % DAYS.length];
    const jumps = JUMPS[JUMPS.length - 1 - Math.floor(i / DAYS.length)];
    const date = new Date(now);
    // Every other day, with the weekend's rest falling once a week.
    date.setDate(date.getDate() - 1 - i * 2 - Math.floor(i / 3));
    date.setHours(10, 15, 0, 0);
    return {
      day,
      date: date.toISOString(),
      exercises: EXERCISES[day].map(({ id, name, sets }) => {
        const [start, step] = LOADS[id];
        return {
          id,
          name,
          series: Array.from({ length: sets }, (_, s) => ({
            kg: start + step * jumps,
            reps: 8 - Math.floor(s / 2),
            feel: s === sets - 1 ? ('hard' as const) : ('good' as const),
          })),
        };
      }),
    };
  });
}
