import { describe, expect, it } from 'vitest';
import plan from '../data/plan.json';
import { dialPoint, formatDuration, isNightTime, mealStates, minutesUntil, parseTime, splitMealTime } from './clock';

const at = (hhmm: string) => parseTime(hhmm)!;

describe('parseTime', () => {
  it('reads the first hour of a meal label', () => {
    expect(parseTime('~08:30–09:00 · Al despertar')).toBe(510);
    expect(parseTime('sin hora')).toBeNull();
  });

  it('finds an hour in every meal and shift of the plan', () => {
    for (const shift of Object.values(plan.shifts)) {
      for (const meal of shift.meals) expect(parseTime(meal.time)).not.toBeNull();
      expect(parseTime(shift.clock.gym)).not.toBeNull();
    }
  });
});

describe('splitMealTime', () => {
  it('keeps everything after the hour as context', () => {
    expect(splitMealTime('~10:00 · Pausa · trabajo')).toEqual({ hour: '10:00', context: 'Pausa · trabajo' });
  });
});

describe('minutesUntil / formatDuration', () => {
  it('wraps past midnight', () => {
    expect(minutesUntil(at('23:30'), at('00:30'))).toBe(60);
  });
  it('formats hours and minutes', () => {
    expect([130, 45, 180].map(formatDuration)).toEqual(['2 h 10 min', '45 min', '3 h']);
  });
});

describe('mealStates', () => {
  const day = ['08:00', '12:00', '23:00'].map(at);
  const night = ['15:30', '18:00', '00:30', '03:30', '07:30'].map(at);

  it('marks past, next and upcoming meals', () => {
    expect(mealStates(day, at('09:00'))).toEqual({ states: ['past', 'next', 'upcoming'], next: 1, inMinutes: 180 });
  });
  it('still counts a meal as next at its exact time', () => {
    expect(mealStates(day, at('12:00'))).toMatchObject({ next: 1, inMinutes: 0 });
  });
  it('rolls over to the first meal once the day is done', () => {
    expect(mealStates(day, at('23:30'))).toEqual({ states: ['next', 'past', 'past'], next: 0, inMinutes: 510 });
  });
  it('treats meals after midnight as later in the same night shift', () => {
    expect(mealStates(night, at('23:00'))).toMatchObject({ next: 2, inMinutes: 90 });
    expect(mealStates(night, at('02:00'))).toMatchObject({ next: 3, inMinutes: 90 });
  });
});

describe('dialPoint', () => {
  it('puts noon at the top and 18:00 on the right', () => {
    const noon = dialPoint(at('12:00'), 100, 100);
    const six = dialPoint(at('18:00'), 100, 100);
    expect([noon.x, noon.y].map(Math.round)).toEqual([100, 0]);
    expect([six.x, six.y].map(Math.round)).toEqual([200, 100]);
  });
});

describe('isNightTime', () => {
  it('covers 22:00 to 06:59', () => {
    const h = (hour: number) => isNightTime(new Date(2026, 0, 1, hour));
    expect([21, 22, 3, 6, 7].map(h)).toEqual([false, true, true, true, false]);
  });
});
