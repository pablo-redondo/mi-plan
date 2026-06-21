import { describe, expect, it } from 'vitest';
import { generateBroskiMessage } from './broski';
import type { Session } from '../types/diary';

const session: Session = {
  day: 'PUSH',
  date: '2026-06-21T10:00:00.000Z',
  exercises: [{ id: 'push_banca_plano', name: 'Press banca plano', series: [{ kg: 80, reps: 8, feel: 'good' }] }],
};

describe('generateBroskiMessage', () => {
  it('includes the day, date and series without a previous session', () => {
    const msg = generateBroskiMessage(session, null);
    expect(msg).toContain('PUSH');
    expect(msg).toContain('Press banca plano');
    expect(msg).toContain('80kg × 8reps');
    expect(msg).not.toContain('VS sesión anterior');
  });

  it('shows a PR arrow when the current max kg beats the previous one', () => {
    const prev: Session = {
      ...session,
      exercises: [{ ...session.exercises[0], series: [{ kg: 75, reps: 8, feel: 'good' }] }],
    };
    const msg = generateBroskiMessage(session, prev);
    expect(msg).toContain('↑ Press banca plano: 75 → 80kg 🏆');
  });

  it('shows a down arrow when the current max kg is lower than the previous one', () => {
    const prev: Session = {
      ...session,
      exercises: [{ ...session.exercises[0], series: [{ kg: 85, reps: 8, feel: 'good' }] }],
    };
    const msg = generateBroskiMessage(session, prev);
    expect(msg).toContain('↓ Press banca plano: 85 → 80kg');
  });

  it('ignores exercises absent from the previous session', () => {
    const prev: Session = { ...session, exercises: [] };
    const msg = generateBroskiMessage(session, prev);
    expect(msg).toContain('VS sesión anterior');
    expect(msg).not.toContain('Press banca plano: ');
  });
});
