import type { DayKey, Session } from '../types/diary';
import { maxKg } from '../types/diary';

const ROTATION: DayKey[] = ['PUSH', 'PULL', 'LEGS'];

/** The day that follows the last logged session in the Push/Pull/Legs rotation. */
export function nextTrainingDay(sessions: Session[]): DayKey {
  if (sessions.length === 0) return ROTATION[0];
  return ROTATION[(ROTATION.indexOf(sessions[0].day) + 1) % ROTATION.length];
}

/** Top weight of an exercise in its last `limit` sessions, oldest first. */
export function topWeights(sessions: Session[], exId: string, limit = 8): number[] {
  return sessions
    .flatMap((s) => s.exercises.filter((e) => e.id === exId && e.series.length > 0))
    .slice(0, limit)
    .map((e) => maxKg(e.series))
    .reverse();
}

/** "5–7 reps" → "5–7" + "reps"; "40–60s" → "40–60" + "segundos". */
export function splitReps(reps: string): { amount: string; unit: string } {
  const [, amount = reps, unit = ''] = reps.match(/^([\d–-]+)\s*(.*)$/) ?? [];
  return { amount, unit: unit === 's' ? 'segundos' : unit };
}
