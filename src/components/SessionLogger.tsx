import { useMemo, useRef, useState } from 'react';
import type { DayKey, ExerciseLog, Feel, Session } from '../types/diary';
import { EXERCISES, maxKg } from '../types/diary';
import { parseSessionsExport, useSessions } from '../hooks/useSessions';
import { generateBroskiMessage } from '../lib/broski';

const FEEL_OPTIONS: { feel: Feel; emoji: string; label: string }[] = [
  { feel: 'easy', emoji: '😊', label: 'Fácil' },
  { feel: 'good', emoji: '💪', label: 'Buena' },
  { feel: 'hard', emoji: '🔥', label: 'Dura' },
];

type DraftSet = { kg: string; reps: string; feel: Feel };
type Draft = Record<string, DraftSet[]>;

function emptyDraft(day: DayKey): Draft {
  const draft: Draft = {};
  for (const ex of EXERCISES[day]) {
    draft[ex.id] = Array.from({ length: ex.sets }, () => ({ kg: '', reps: '', feel: 'good' as Feel }));
  }
  return draft;
}

export function SessionLogger() {
  const { sessions, saveSession, deleteSession, importSessions, getLastExerciseLog, getPrevSessionFor } =
    useSessions();
  const [day, setDay] = useState<DayKey>('PUSH');
  const [draft, setDraft] = useState<Draft>(() => emptyDraft('PUSH'));
  const [broskiMsg, setBroskiMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const exercises = EXERCISES[day];

  const filledCount = useMemo(
    () => exercises.filter((ex) => draft[ex.id]?.some((s) => s.kg && s.reps)).length,
    [draft, exercises],
  );
  const progressPct = exercises.length ? Math.round((filledCount / exercises.length) * 100) : 0;

  function changeDay(next: DayKey) {
    setDay(next);
    setDraft(emptyDraft(next));
    setBroskiMsg(null);
  }

  function updateSet(exId: string, idx: number, patch: Partial<DraftSet>) {
    setDraft((prev) => {
      const next = { ...prev, [exId]: prev[exId].map((s, i) => (i === idx ? { ...s, ...patch } : s)) };
      return next;
    });
  }

  function handleSave() {
    const exerciseLogs: ExerciseLog[] = [];
    for (const ex of exercises) {
      const series = (draft[ex.id] ?? [])
        .map((s) => ({ kg: parseFloat(s.kg), reps: parseInt(s.reps, 10), feel: s.feel }))
        .filter((s) => !isNaN(s.kg) && !isNaN(s.reps) && s.reps > 0);
      if (series.length > 0) exerciseLogs.push({ id: ex.id, name: ex.name, series });
    }

    if (exerciseLogs.length === 0) {
      alert('Apunta al menos una serie antes de guardar.');
      return;
    }

    const session: Session = { day, date: new Date().toISOString(), exercises: exerciseLogs };
    const prevSession = getPrevSessionFor(day, -1);
    saveSession(session);
    setDraft(emptyDraft(day));
    setBroskiMsg(generateBroskiMessage(session, prevSession));
    setCopied(false);
  }

  async function copyMsg() {
    if (!broskiMsg) return;
    try {
      await navigator.clipboard.writeText(broskiMsg);
    } catch {
      alert('No se pudo copiar automáticamente. Selecciona el texto y cópialo manualmente.');
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  }

  return (
    <div>
      <div className="mb-2.5 text-[11px] text-sub">Tipo de día</div>
      <div className="flex gap-[5px] mb-3.5">
        {(Object.keys(EXERCISES) as DayKey[]).map((d) => (
          <button
            key={d}
            onClick={() => changeDay(d)}
            className={`flex-1 py-2 px-1 rounded border text-xs font-mono font-bold ${
              d === day ? 'border-accent bg-accent-dim text-accent' : 'border-border bg-surface2 text-sub'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="flex gap-2.5 mb-4 items-center">
        <div className="flex-1 h-[5px] bg-surface3 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-accent to-[#b8ff00] rounded-full transition-[width] duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span className="text-xs text-sub whitespace-nowrap">
          {filledCount} / {exercises.length} ejercicios
        </span>
      </div>

      {exercises.map((ex, exIdx) => {
        const lastLog = getLastExerciseLog(day, ex.id);
        return (
          <div key={ex.id} className="bg-surface2 rounded-md border-l-[3px] border-y border-r border-accent/40 border-y-border border-r-border overflow-hidden mb-3">
            <div className="px-4 pt-4 pb-3 border-b border-border">
              <div className="text-[11px] font-mono font-semibold text-accent mb-1 uppercase tracking-wider">
                Ejercicio {exIdx + 1} de {exercises.length}
              </div>
              <div className="text-[17px] font-bold text-text leading-tight">{ex.name}</div>
              <div className="text-xs font-mono text-sub mt-1">
                {ex.sets} series
                {lastLog && (
                  <>
                    {' '}
                    &middot; Último: <strong>{maxKg(lastLog.series)}kg</strong>
                  </>
                )}
              </div>
            </div>
            <div className="px-3.5 pt-3 pb-3.5">
              <div className="grid grid-cols-[30px_1fr_1fr_90px] gap-1.5 mb-2">
                <span className="text-[10px] font-mono font-semibold text-sub2 uppercase tracking-wide text-left">Serie</span>
                <span className="text-[10px] font-mono font-semibold text-sub2 uppercase tracking-wide text-center">kg</span>
                <span className="text-[10px] font-mono font-semibold text-sub2 uppercase tracking-wide text-center">Reps</span>
                <span className="text-[10px] font-mono font-semibold text-sub2 uppercase tracking-wide text-center">Sensación</span>
              </div>
              {draft[ex.id]?.map((set, sIdx) => {
                const last = lastLog?.series[sIdx];
                return (
                  <div key={sIdx} className="grid grid-cols-[30px_1fr_1fr_90px] gap-1.5 mb-2 items-center last:mb-0">
                    <span className="text-[13px] font-mono font-bold text-accent">S{sIdx + 1}</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step={0.5}
                      aria-label={`${ex.name}, serie ${sIdx + 1}, kilos`}
                      placeholder={last ? String(last.kg) : 'kg'}
                      value={set.kg}
                      onChange={(e) => updateSet(ex.id, sIdx, { kg: e.target.value })}
                      className="w-full bg-surface border-[1.5px] border-border rounded-[10px] py-3 px-1 text-lg font-mono font-semibold text-text text-center tabular-nums focus-visible:outline-2 focus-visible:outline-accent focus-visible:border-accent"
                    />
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      aria-label={`${ex.name}, serie ${sIdx + 1}, repeticiones`}
                      placeholder={last ? String(last.reps) : 'reps'}
                      value={set.reps}
                      onChange={(e) => updateSet(ex.id, sIdx, { reps: e.target.value })}
                      className="w-full bg-surface border-[1.5px] border-border rounded-[10px] py-3 px-1 text-lg font-mono font-semibold text-text text-center tabular-nums focus-visible:outline-2 focus-visible:outline-accent focus-visible:border-accent"
                    />
                    <div className="flex gap-1">
                      {FEEL_OPTIONS.map((opt) => (
                        <button
                          key={opt.feel}
                          type="button"
                          aria-label={`Sensación: ${opt.label}`}
                          aria-pressed={set.feel === opt.feel}
                          onClick={() => updateSet(ex.id, sIdx, { feel: opt.feel })}
                          className={`flex-1 py-[11px] px-0.5 rounded border-[1.5px] text-sm text-center transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                            set.feel === opt.feel ? 'border-accent bg-accent-dim' : 'border-border bg-surface'
                          }`}
                        >
                          {opt.emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      <button
        onClick={handleSave}
        className="w-full mt-1 py-3.5 rounded-[10px] bg-accent text-black text-sm font-bold tracking-wide"
      >
        ✓ Guardar sesión
      </button>

      {broskiMsg && (
        <div className="mt-3 bg-gradient-to-br from-accent/[0.08] to-accent/[0.03] border border-accent/20 rounded-2xl p-4">
          <div className="text-sm font-bold text-accent mb-1.5 flex items-center gap-1.5">🤖 Análisis de Broski</div>
          <div className="text-[13px] text-sub mb-2.5">Copia este mensaje y pégalo en Claude.ai 👇</div>
          <div className="bg-surface3 rounded-[10px] p-3 text-xs text-sub whitespace-pre-wrap leading-relaxed border border-border">
            {broskiMsg}
          </div>
          <button
            onClick={copyMsg}
            className="mt-2.5 w-full py-3.5 rounded-[10px] text-sm font-bold"
            style={{ background: copied ? 'var(--green)' : 'var(--accent)', color: '#000' }}
          >
            {copied ? '✓ ¡Copiado! Pégalo en Claude.ai' : '📋 Copiar mensaje para Broski'}
          </button>
        </div>
      )}

      <SessionHistory sessions={sessions} onDelete={deleteSession} onImport={importSessions} />
    </div>
  );
}

function SessionHistory({
  sessions,
  onDelete,
  onImport,
}: {
  sessions: Session[];
  onDelete: (idx: number) => void;
  onImport: (sessions: Session[]) => void;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const feelEmoji = { easy: '😊', good: '💪', hard: '🔥' } as const;

  return (
    <>
      <div className="flex items-center justify-between mt-5 mb-2.5">
        <div className="text-[11px] font-semibold text-sub uppercase tracking-wider">Historial</div>
        <HistoryBackup sessions={sessions} onImport={onImport} />
      </div>
      {sessions.length === 0 && (
        <div className="text-center py-8 px-4 text-sub text-[13px]">
          Aún no hay sesiones guardadas.
          <br />
          💪 ¡Haz tu primer entreno!
        </div>
      )}
      {sessions.map((s, idx) => {
        const d = new Date(s.date);
        const dateStr = `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}h`;
        const totalSeries = s.exercises.reduce((acc, e) => acc + e.series.length, 0);
        const open = openIdx === idx;

        return (
          <div key={idx} className="bg-surface border border-border rounded-2xl mb-2 overflow-hidden">
            <button
              type="button"
              aria-expanded={open}
              className="w-full flex items-center gap-2.5 px-[15px] py-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
              onClick={() => setOpenIdx(open ? null : idx)}
            >
              <span className="text-[11px] font-mono font-bold px-2.5 py-[3px] rounded bg-surface2 border border-border text-text">
                {s.day}
              </span>
              <span className="text-xs font-mono text-sub flex-1">{dateStr}</span>
              <span className="text-xs font-mono text-sub">{totalSeries} series</span>
              <span className={`text-sub2 text-xs transition-transform ${open ? 'rotate-180' : ''}`}>▾</span>
            </button>
            {open && (
              <div className="px-[15px] pb-3">
                {s.exercises.map((ex, exi) => {
                  const prev = sessions.slice(idx + 1).find((ps) => ps.day === s.day && ps.exercises.some((e) => e.id === ex.id));
                  const prevEx = prev?.exercises.find((e) => e.id === ex.id);
                  const curMax = maxKg(ex.series);
                  let vs: React.ReactNode = null;
                  let isPR = false;
                  if (prevEx) {
                    const prevMax = maxKg(prevEx.series);
                    if (curMax > prevMax) {
                      vs = <span className="text-[11px] text-green">↑{(curMax - prevMax).toFixed(1)}kg</span>;
                      isPR = true;
                    } else if (curMax < prevMax) {
                      vs = <span className="text-[11px] text-red">↓{(prevMax - curMax).toFixed(1)}kg</span>;
                    } else {
                      vs = <span className="text-[11px] text-sub">=</span>;
                    }
                  }
                  return (
                    <div key={exi} className="py-[7px] border-b border-border last:border-b-0 text-[13px]">
                      <div className="font-semibold text-text mb-1 flex items-center gap-2">
                        {ex.name}
                        {isPR && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-accent-dim text-accent border border-accent/30">
                            🏆 PR
                          </span>
                        )}
                        {vs}
                      </div>
                      <div className="flex gap-1.5 flex-wrap">
                        {ex.series.map((serie, si) => (
                          <span
                            key={si}
                            className="text-[11px] font-mono px-2 py-0.5 rounded bg-surface2 border border-border text-sub tabular-nums"
                          >
                            S{si + 1} {serie.kg}kg×{serie.reps} {feelEmoji[serie.feel]}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
                <button
                  onClick={() => {
                    if (confirm('¿Seguro que quieres borrar esta sesión?')) onDelete(idx);
                  }}
                  className="mt-2.5 py-[7px] px-3.5 rounded-lg border border-red-bg bg-transparent text-red text-xs"
                >
                  🗑 Borrar sesión
                </button>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

function HistoryBackup({ sessions, onImport }: { sessions: Session[]; onImport: (sessions: Session[]) => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  function exportSessions() {
    const blob = new Blob([JSON.stringify(sessions, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mi-plan-diario-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const imported = parseSessionsExport(await file.text());
      onImport(imported);
      alert(`Importadas ${imported.length} sesiones.`);
    } catch {
      alert('No se pudo importar el archivo. ¿Seguro que es un export de Mi Plan?');
    }
  }

  return (
    <div className="flex gap-1.5">
      <button
        type="button"
        onClick={exportSessions}
        disabled={sessions.length === 0}
        className="text-[11px] font-mono font-semibold px-2 py-1 rounded border border-border bg-surface2 text-sub disabled:opacity-30 disabled:cursor-not-allowed"
      >
        ⬇ Exportar
      </button>
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="text-[11px] font-mono font-semibold px-2 py-1 rounded border border-border bg-surface2 text-sub"
      >
        ⬆ Importar
      </button>
      <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={handleFileChange} />
    </div>
  );
}
