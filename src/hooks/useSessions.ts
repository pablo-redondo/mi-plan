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

export function useSessions() {
  const [sessions, setSessions] = useState<Session[]>(readSessions);

  const saveSession = useCallback((session: Session) => {
    setSessions((prev) => {
      const next = [session, ...prev];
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

  return { sessions, saveSession, deleteSession, getLastExerciseLog, getPrevSessionFor };
}

export function exerciseDefsFor(day: DayKey, all: Record<DayKey, ExerciseDef[]>) {
  return all[day] ?? [];
}
