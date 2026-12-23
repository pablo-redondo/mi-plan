import { describe, expect, it } from 'vitest';
import type { DayKey, Session } from '../types/diary';
import { nextTrainingDay, splitReps, exerciseHistory } from './training';

const session = (day: DayKey, kgs: number[] = []): Session => ({
  day,
  date: '2026-01-01T10:00:00.000Z',
  exercises: [{ id: 'x', name: 'X', series: kgs.map((kg) => ({ kg, reps: 5, feel: 'good' })) }],
});

describe('nextTrainingDay', () => {
  it('starts with PUSH and follows the rotation from the newest session', () => {
    expect(nextTrainingDay([])).toBe('PUSH');
    expect(nextTrainingDay([session('PUSH'), session('LEGS')])).toBe('PULL');
    expect(nextTrainingDay([session('LEGS')])).toBe('PUSH');
  });
});

describe('exerciseHistory', () => {
  it('returns each session top weight, oldest first, capped to the limit', () => {
    const newestFirst = [session('PUSH', [80, 85]), session('PUSH', [80]), session('PUSH', [70])];
    const kgs = (...args: Parameters<typeof exerciseHistory>) => exerciseHistory(...args).map((p) => p.kg);
    expect(kgs(newestFirst, 'x')).toEqual([70, 80, 85]);
    expect(kgs(newestFirst, 'x', 2)).toEqual([80, 85]);
    expect(kgs(newestFirst, 'otro')).toEqual([]);
  });
});

describe('splitReps', () => {
  it('separates the amount from its unit', () => {
    expect(splitReps('5–7 reps')).toEqual({ amount: '5–7', unit: 'reps' });
    expect(splitReps('40–60s')).toEqual({ amount: '40–60', unit: 'segundos' });
    expect(splitReps('Al fallo')).toEqual({ amount: 'Al fallo', unit: '' });
  });
});
