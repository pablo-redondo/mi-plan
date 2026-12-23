import { describe, expect, it } from 'vitest';
import { parseSessionsExport } from '../hooks/useSessions';
import { EXERCISES } from '../types/diary';
import { demoSessions } from './demo';
import { exerciseHistory } from './training';

describe('demoSessions', () => {
  const now = new Date('2026-03-10T09:00:00');
  const sessions = demoSessions(now);

  it('is a valid diary, newest first and all in the past', () => {
    expect(parseSessionsExport(JSON.stringify(sessions))).toHaveLength(sessions.length);
    const dates = sessions.map((s) => s.date);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(new Date(dates[0]) < now).toBe(true);
  });

  it('gives every exercise a history that ends heavier than it started', () => {
    for (const ex of Object.values(EXERCISES).flat()) {
      const history = exerciseHistory(sessions, ex.id);
      expect(history.length).toBeGreaterThan(1);
      expect(history.at(-1)!.kg).toBeGreaterThan(history[0].kg);
    }
  });
});
