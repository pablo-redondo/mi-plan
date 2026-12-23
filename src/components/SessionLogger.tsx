import { useMemo, useRef, useState } from 'react';
import type { DayKey, ExerciseLog, Feel, Session } from '../types/diary';
import { EXERCISES, maxKg } from '../types/diary';
import { parseSessionsExport, type useSessions } from '../hooks/useSessions';
import { generateBroskiMessage } from '../lib/broski';
import { topWeights } from '../lib/training';
import { Collapse } from './Collapse';
import { FeelIcon } from './FeelIcon';
import { Icon } from './Icon';
import { Panel, SplitLayout } from './Panel';
import { SectionLabel } from './SectionLabel';
import { Sparkline } from './Sparkline';

const FEEL_OPTIONS: { feel: Feel; label: string }[] = [
  { feel: 'easy', label: 'Fácil' },
  { feel: 'good', label: 'Buena' },
  { feel: 'hard', label: 'Dura' },
];

const SET_GRID = 'grid grid-cols-[24px_minmax(0,1fr)_minmax(0,1fr)_104px] items-center gap-1.5 @[280px]:grid-cols-[28px_minmax(0,1fr)_minmax(0,1fr)_126px] @[280px]:gap-2';
const INPUT =
  'num h-12 w-full rounded-xl border-2 border-transparent bg-surface3 px-0.5 text-center text-[18px] @[280px]:text-[21px] text-text placeholder:font-medium placeholder:text-sub2 focus:border-accent focus:outline-none';

type DraftSet = { kg: string; reps: string; feel: Feel };
type Draft = Record<string, DraftSet[]>;

function emptyDraft(day: DayKey): Draft {
  const draft: Draft = {};
  for (const ex of EXERCISES[day]) {
    draft[ex.id] = Array.from({ length: ex.sets }, () => ({ kg: '', reps: '', feel: 'good' as Feel }));
  }
  return draft;
}

export function SessionLogger({
  initialDay,
  diary,
}: {
  initialDay: DayKey;
  diary: ReturnType<typeof useSessions>;
}) {
  const { sessions, saveSession, deleteSession, importSessions, getLastExerciseLog, getPrevSessionFor } = diary;
  const [day, setDay] = useState<DayKey>(initialDay);
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(initialDay));
  const [broskiMsg, setBroskiMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const exercises = EXERCISES[day];

  const filled = useMemo(
    () => exercises.map((ex) => draft[ex.id]?.some((s) => s.kg && s.reps) ?? false),
    [draft, exercises],
  );
  const filledCount = filled.filter(Boolean).length;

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
    <SplitLayout
      aside={
        <Panel className="p-3 pb-5">
          <div className="grid grid-cols-3 gap-1 rounded-2xl bg-onpanel/10 p-1" role="group" aria-label="Tipo de día">
            {(Object.keys(EXERCISES) as DayKey[]).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={d === day}
                onClick={() => changeDay(d)}
                className={`display min-h-12 rounded-xl text-[16px] transition-colors ${
                  d === day ? 'bg-onpanel text-panel' : 'hover:bg-onpanel/10'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
          <div className="mt-5 flex items-end justify-between gap-4 px-2">
            <div className="text-[16px] leading-snug font-bold">
              Ejercicios
              <br />
              apuntados
            </div>
            <div className="display text-[52px] leading-[0.85] tabular-nums">
              {filledCount}
              <span className="text-[28px]">/{exercises.length}</span>
            </div>
          </div>
          <div className="mt-4 flex gap-1.5 px-2" aria-hidden="true">
            {filled.map((done, i) => (
              <span
                key={exercises[i].id}
                className={`h-3 flex-1 rounded-[4px] transition-colors duration-300 ${done ? 'bg-onpanel' : 'bg-onpanel/18'}`}
              />
            ))}
          </div>
        </Panel>
      }
    >
      <div className="@container">
        <div className="grid items-start gap-3 @min-[620px]:grid-cols-2">
          {exercises.map((ex) => {
            const lastLog = getLastExerciseLog(day, ex.id);
            return (
              <section key={ex.id} aria-label={ex.name} className="@container rounded-card bg-surface p-4">
                <div className="mb-4 flex min-h-11 items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-[18px] leading-tight font-bold">{ex.name}</h3>
                    <p className="mt-1 text-[14px] text-sub">
                      {ex.sets} series
                      {lastLog && (
                        <>
                          {' · '}última vez <strong className="num text-text">{maxKg(lastLog.series)}kg</strong>
                        </>
                      )}
                    </p>
                  </div>
                  <Sparkline values={topWeights(sessions, ex.id)} />
                </div>

                <div className={`${SET_GRID} mb-1.5 text-center text-[12px] text-sub`}>
                  <span />
                  <span>kg</span>
                  <span>reps</span>
                  <span className="grid grid-cols-3">
                    {FEEL_OPTIONS.map((o) => (
                      <span key={o.feel}>{o.label}</span>
                    ))}
                  </span>
                </div>
                {draft[ex.id]?.map((set, sIdx) => {
                  const last = lastLog?.series[sIdx];
                  const done = Boolean(set.kg && set.reps);
                  return (
                    <div key={sIdx} className={`${SET_GRID} mb-2 last:mb-0`}>
                      <span
                        className={`num flex h-7 items-center justify-center rounded-lg text-[16px] transition-colors ${
                          done ? 'bg-accent text-ink' : 'text-sub'
                        }`}
                      >
                        {sIdx + 1}
                      </span>
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step={0.5}
                        aria-label={`${ex.name}, serie ${sIdx + 1}, kilos`}
                        placeholder={last ? String(last.kg) : '–'}
                        value={set.kg}
                        onChange={(e) => updateSet(ex.id, sIdx, { kg: e.target.value })}
                        className={INPUT}
                      />
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        aria-label={`${ex.name}, serie ${sIdx + 1}, repeticiones`}
                        placeholder={last ? String(last.reps) : '–'}
                        value={set.reps}
                        onChange={(e) => updateSet(ex.id, sIdx, { reps: e.target.value })}
                        className={INPUT}
                      />
                      <div className="grid h-12 grid-cols-3 gap-0.5 rounded-xl bg-surface3 p-1">
                        {FEEL_OPTIONS.map((opt) => (
                          <button
                            key={opt.feel}
                            type="button"
                            aria-label={`Sensación: ${opt.label}`}
                            aria-pressed={set.feel === opt.feel}
                            onClick={() => updateSet(ex.id, sIdx, { feel: opt.feel })}
                            className={`flex items-center justify-center rounded-lg transition-colors ${
                              set.feel === opt.feel ? 'bg-text text-bg' : 'text-sub hover:text-text'
                            }`}
                          >
                            <FeelIcon feel={opt.feel} />
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </section>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        className="mt-4 flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full bg-accent text-[17px] font-bold text-ink transition-transform active:scale-[0.98]"
      >
        <Icon name="check" className="size-5" />
        Guardar sesión
      </button>

      {broskiMsg && (
        <div className="mt-4 rounded-card bg-surface2 p-4 wide:p-6">
          <h3 className="display text-[21px]">Análisis de Broski</h3>
          <p className="mt-1.5 text-[15px] text-sub">Copia este mensaje y pégalo en Claude.ai.</p>
          <div className="mt-3 rounded-2xl bg-bg p-4 text-[14px] leading-relaxed whitespace-pre-wrap text-sub">
            {broskiMsg}
          </div>
          <button
            type="button"
            onClick={copyMsg}
            className={`mt-3 flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full text-[16px] font-bold text-ink transition-colors ${
              copied ? 'bg-green' : 'bg-accent'
            }`}
          >
            <Icon name={copied ? 'check' : 'copy'} className="size-5" />
            {copied ? 'Copiado. Pégalo en Claude.ai' : 'Copiar mensaje para Broski'}
          </button>
        </div>
      )}

      <SessionHistory sessions={sessions} onDelete={deleteSession} onImport={importSessions} />
    </SplitLayout>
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

  return (
    <>
      <div className="mt-10 mb-3.5 flex flex-wrap items-center justify-between gap-3 [&>h2]:my-0">
        <SectionLabel>Historial</SectionLabel>
        <HistoryBackup sessions={sessions} onImport={onImport} />
      </div>
      {sessions.length === 0 && (
        <div className="flex flex-col items-center rounded-card bg-surface px-6 py-10 text-center">
          <Icon name="dumbbell" className="size-10 text-accent" />
          <p className="mt-3 text-[17px] font-bold">Aún no hay sesiones guardadas</p>
          <p className="mt-1 text-[15px] text-sub">Apunta tu primer entreno y aquí verás cómo suben las cargas.</p>
        </div>
      )}
      {sessions.map((s, idx) => {
        const d = new Date(s.date);
        const dateStr = `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}h`;
        const totalSeries = s.exercises.reduce((acc, e) => acc + e.series.length, 0);
        const open = openIdx === idx;

        return (
          <div
            key={`${s.day}-${s.date}`}
            className={`mb-2.5 overflow-hidden rounded-card transition-colors ${open ? 'bg-surface2' : 'bg-surface hover:bg-surface2'}`}
          >
            <button
              type="button"
              aria-expanded={open}
              className="flex min-h-16 w-full items-center gap-4 rounded-card px-4 py-3 text-left -outline-offset-2"
              onClick={() => setOpenIdx(open ? null : idx)}
            >
              <span className="display w-[68px] shrink-0 text-[19px]">{s.day}</span>
              <span className="min-w-0 flex-1 text-[14px] leading-snug text-sub">
                <span className="num block text-[16px] text-text">{dateStr}</span>
                {totalSeries} {totalSeries === 1 ? 'serie' : 'series'}
              </span>
              <Icon
                name="chevron"
                className={`size-5 text-sub transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
              />
            </button>
            <Collapse open={open}>
              <div className="px-4 pb-4">
                {s.exercises.map((ex, exi) => {
                  const prev = sessions
                    .slice(idx + 1)
                    .find((ps) => ps.day === s.day && ps.exercises.some((e) => e.id === ex.id));
                  const prevEx = prev?.exercises.find((e) => e.id === ex.id);
                  const delta = prevEx ? maxKg(ex.series) - maxKg(prevEx.series) : null;
                  return (
                    <div key={exi} className="border-t border-surface3 py-3">
                      <div className="mb-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[16px] font-bold">
                        {ex.name}
                        {delta !== null && <Delta kg={delta} />}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {ex.series.map((serie, si) => (
                          <span
                            key={si}
                            className="num flex items-center gap-1.5 rounded-lg bg-surface3 px-2.5 py-1 text-[15px]"
                          >
                            {serie.kg}kg × {serie.reps}
                            <span
                              className="text-sub"
                              title={`Sensación: ${FEEL_OPTIONS.find((o) => o.feel === serie.feel)?.label}`}
                            >
                              <FeelIcon feel={serie.feel} className="size-3.5" />
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('¿Seguro que quieres borrar esta sesión?')) onDelete(idx);
                  }}
                  className="mt-1 flex min-h-11 items-center gap-2 rounded-full bg-red-bg px-4 text-[14px] font-semibold text-red"
                >
                  <Icon name="trash" className="size-[18px]" />
                  Borrar sesión
                </button>
              </div>
            </Collapse>
          </div>
        );
      })}
    </>
  );
}

/** Change in top weight against the previous session of the same day. */
function Delta({ kg }: { kg: number }) {
  if (kg === 0) return <span className="text-[14px] font-medium text-sub">igual</span>;
  if (kg < 0) return <span className="num text-[15px] text-red">↓ {Math.abs(kg).toFixed(1)}kg</span>;
  return (
    <>
      <span className="num text-[15px] text-green">↑ {kg.toFixed(1)}kg</span>
      <span className="flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[12px] font-bold text-ink">
        <Icon name="trophy" className="size-3.5" />
        PR
      </span>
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
        className="flex min-h-11 items-center gap-2 rounded-full bg-surface2 px-4 text-[14px] font-semibold text-text transition-colors hover:bg-surface3 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <Icon name="download" className="size-[18px]" />
        Exportar
      </button>
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="flex min-h-11 items-center gap-2 rounded-full bg-surface2 px-4 text-[14px] font-semibold text-text transition-colors hover:bg-surface3"
      >
        <Icon name="upload" className="size-[18px]" />
        Importar
      </button>
      <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={handleFileChange} />
    </div>
  );
}
