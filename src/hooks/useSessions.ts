import { useCallback, useState } from 'react';
import type { DayKey, ExerciseDef, Session } from '../types/diary';

// Unversioned key kept for compatibility with the original plan_pablo_v9.html app.
const STORAGE_KEY = 'pablo_sessions';

function readSessions(): Session[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session[]) : [];
  } catch {
    return [];
  }
}

function persist(sessions: Session[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Quota exceeded or storage disabled (e.g. private browsing) — state still
    // updates in memory, it just won't survive a reload.
  }
}

function isSession(value: unknown): value is Session {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    (v.day === 'PUSH' || v.day === 'PULL' || v.day === 'LEGS') &&
    typeof v.date === 'string' &&
    Array.isArray(v.exercises)
  );
}

export function useSessions() {
  const [sessions, setSessions] = useState<Session[]>(readSessions);

  const saveSession = useCallback((session: Session) => {
    setSessions((prev) => {
      const next = [session, ...prev];
      persist(next);
      return next;
    });
  }, []);

  const importSessions = useCallback((imported: Session[]) => {
    setSessions((prev) => {
      const byKey = new Map(prev.map((s) => [`${s.day}__${s.date}`, s]));
      for (const s of imported) byKey.set(`${s.day}__${s.date}`, s);
      const next = [...byKey.values()].sort((a, b) => b.date.localeCompare(a.date));
      persist(next);
      return next;
    });
  }, []);

  const deleteSession = useCallback((idx: number) => {
    setSessions((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      persist(next);
      return next;
    });
  }, []);

  const getLastExerciseLog = useCallback(
    (day: DayKey, exId: string) => {
      for (const s of sessions) {
        if (s.day !== day) continue;
        const ex = s.exercises.find((e) => e.id === exId);
        if (ex) return ex;
      }
      return null;
    },
    [sessions],
  );

  const getPrevSessionFor = useCallback(
    (day: DayKey, beforeIdx: number) => {
      for (let i = beforeIdx + 1; i < sessions.length; i++) {
        if (sessions[i].day === day) return sessions[i];
      }
      return null;
    },
    [sessions],
  );

  return { sessions, saveSession, deleteSession, importSessions, getLastExerciseLog, getPrevSessionFor };
}

/** Throws if `text` isn't a valid sessions export, so callers can show an error. */
export function parseSessionsExport(text: string): Session[] {
  const data: unknown = JSON.parse(text);
  if (!Array.isArray(data) || !data.every(isSession)) {
    throw new Error('El archivo no contiene un diario de sesiones válido.');
  }
  return data;
}

export function exerciseDefsFor(day: DayKey, all: Record<DayKey, ExerciseDef[]>) {
  return all[day] ?? [];
}
