export type DayKey = 'PUSH' | 'PULL' | 'LEGS';
export type Feel = 'easy' | 'good' | 'hard';

export interface ExerciseDef {
  id: string;
  name: string;
  sets: number;
}

export interface SeriesEntry {
  kg: number;
  reps: number;
  feel: Feel;
}

export interface ExerciseLog {
  id: string;
  name: string;
  series: SeriesEntry[];
}

export interface Session {
  day: DayKey;
  date: string;
  exercises: ExerciseLog[];
}

export const EXERCISES: Record<DayKey, ExerciseDef[]> = {
  PUSH: [
    { id: 'push_banca_plano', name: 'Press banca plano', sets: 4 },
    { id: 'push_banca_incl', name: 'Press banca inclinado', sets: 3 },
    { id: 'push_militar', name: 'Press militar', sets: 4 },
    { id: 'push_elev_lat', name: 'Elevaciones laterales', sets: 4 },
    { id: 'push_fondos', name: 'Fondos en paralelas', sets: 3 },
    { id: 'push_triceps', name: 'Tríceps en polea', sets: 3 },
  ],
  PULL: [
    { id: 'pull_dominadas', name: 'Dominadas', sets: 4 },
    { id: 'pull_remo_barra', name: 'Remo con barra', sets: 4 },
    { id: 'pull_remo_polea', name: 'Remo en polea baja', sets: 3 },
    { id: 'pull_face_pulls', name: 'Face pulls', sets: 3 },
    { id: 'pull_curl_barra', name: 'Curl bíceps con barra', sets: 3 },
    { id: 'pull_curl_martillo', name: 'Curl martillo', sets: 3 },
  ],
  LEGS: [
    { id: 'legs_sentadilla', name: 'Sentadilla con barra', sets: 4 },
    { id: 'legs_pmd_rumano', name: 'Peso muerto rumano', sets: 4 },
    { id: 'legs_prensa', name: 'Prensa de piernas', sets: 3 },
    { id: 'legs_zancadas', name: 'Zancadas andando', sets: 3 },
    { id: 'legs_ext_cuad', name: 'Extensión cuádriceps', sets: 3 },
    { id: 'legs_curl_fem', name: 'Curl femoral', sets: 3 },
  ],
};

export function maxKg(series: SeriesEntry[]): number {
  return Math.max(...series.map((s) => s.kg));
}
