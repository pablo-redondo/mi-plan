import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { parseSessionsExport, useSessions } from './useSessions';
import type { Session } from '../types/diary';

const session = (overrides: Partial<Session> = {}): Session => ({
  day: 'PUSH',
  date: '2026-06-21T10:00:00.000Z',
  exercises: [{ id: 'push_banca_plano', name: 'Press banca plano', series: [{ kg: 80, reps: 8, feel: 'good' }] }],
  ...overrides,
});

beforeEach(() => {
  localStorage.clear();
});

describe('useSessions', () => {
  it('starts empty and persists saved sessions to localStorage', () => {
    const { result } = renderHook(() => useSessions());
    expect(result.current.sessions).toEqual([]);

    act(() => result.current.saveSession(session()));

    expect(result.current.sessions).toHaveLength(1);
    expect(JSON.parse(localStorage.getItem('pablo_sessions')!)).toHaveLength(1);
  });

  it('prepends new sessions, most recent first', () => {
    const { result } = renderHook(() => useSessions());
    act(() => result.current.saveSession(session({ date: '2026-06-19T10:00:00.000Z' })));
    act(() => result.current.saveSession(session({ date: '2026-06-21T10:00:00.000Z' })));

    expect(result.current.sessions[0].date).toBe('2026-06-21T10:00:00.000Z');
  });

  it('never writes the example data, and saving something real ends it', () => {
    const { result } = renderHook(() => useSessions());
    act(() => result.current.startDemo());
    expect(result.current.isDemo).toBe(true);
    expect(result.current.sessions.length).toBeGreaterThan(1);
    expect(localStorage.getItem('pablo_sessions')).toBeNull();

    act(() => result.current.saveSession(session()));
    expect(result.current.isDemo).toBe(false);
    expect(result.current.sessions).toHaveLength(1);
    expect(JSON.parse(localStorage.getItem('pablo_sessions')!)).toHaveLength(1);
  });

  it('deletes a session by index', () => {
    const { result } = renderHook(() => useSessions());
    act(() => result.current.saveSession(session()));
    act(() => result.current.deleteSession(0));

    expect(result.current.sessions).toEqual([]);
  });

  it('finds the last log for an exercise on a given day', () => {
    const { result } = renderHook(() => useSessions());
    act(() => result.current.saveSession(session()));

    const last = result.current.getLastExerciseLog('PUSH', 'push_banca_plano');
    expect(last?.series[0].kg).toBe(80);
    expect(result.current.getLastExerciseLog('PULL', 'push_banca_plano')).toBeNull();
  });

  it('merges imported sessions, deduping by day+date and keeping newest sort order', () => {
    const { result } = renderHook(() => useSessions());
    act(() => result.current.saveSession(session({ date: '2026-06-19T10:00:00.000Z' })));

    act(() =>
      result.current.importSessions([
        session({ date: '2026-06-19T10:00:00.000Z', exercises: [] }), // duplicate key, should overwrite
        session({ date: '2026-06-20T10:00:00.000Z' }),
      ]),
    );

    expect(result.current.sessions).toHaveLength(2);
    expect(result.current.sessions[0].date).toBe('2026-06-20T10:00:00.000Z');
    expect(result.current.sessions[1].exercises).toEqual([]);
  });
});

describe('parseSessionsExport', () => {
  it('parses a valid export', () => {
    const json = JSON.stringify([session()]);
    expect(parseSessionsExport(json)).toEqual([session()]);
  });

  it('throws on malformed JSON', () => {
    expect(() => parseSessionsExport('not json')).toThrow();
  });

  it('throws when the shape does not look like sessions', () => {
    expect(() => parseSessionsExport(JSON.stringify([{ foo: 'bar' }]))).toThrow(
      'El archivo no contiene un diario de sesiones válido.',
    );
  });
});
