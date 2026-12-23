import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DayKey, ExerciseLog, Feel, Session } from '../types/diary';
import { EXERCISES, maxKg } from '../types/diary';
import { parseSessionsExport, type useSessions } from '../hooks/useSessions';
import { useIsDesk } from '../hooks/useMediaQuery';
import { generateBroskiMessage } from '../lib/broski';
import { shortDate } from '../lib/text';
import { exerciseHistory } from '../lib/training';
import { Card } from './Card';
import { FeelIcon } from './FeelIcon';
import { Icon } from './Icon';
import { Panel } from './Panel';
import { ProgressChart } from './ProgressChart';
import { Sheet } from './Sheet';
import { Sparkline } from './Sparkline';

const FEEL_OPTIONS: { feel: Feel; label: string }[] = [
  { feel: 'easy', label: 'Fácil' },
  { feel: 'good', label: 'Buena' },
  { feel: 'hard', label: 'Dura' },
];

const SET_GRID = 'grid grid-cols-[24px_minmax(0,1fr)_minmax(0,1fr)_minmax(108px,1.4fr)] items-center gap-1.5 min-[360px]:gap-2 desk:gap-3';
const INPUT =
  'num h-full min-h-11 land:min-h-10 w-full rounded-xl border-2 border-transparent bg-surface3 px-1 text-center text-[21px] text-text placeholder:font-medium placeholder:text-sub focus:border-accent focus:outline-none desk:text-[26px] roomy:text-[30px]';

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
  tabs,
}: {
  initialDay: DayKey;
  diary: ReturnType<typeof useSessions>;
  tabs: ReactNode;
}) {
  const { sessions, isDemo, startDemo, endDemo, saveSession, deleteSession, importSessions, getLastExerciseLog, getPrevSessionFor } = diary;
  const [day, setDay] = useState<DayKey>(initialDay);
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(initialDay));
  const [broskiMsg, setBroskiMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [exIdx, setExIdx] = useState(0);
  const [historyOpen, setHistoryOpen] = useState(false);
  const isDesk = useIsDesk();

  const exercises = EXERCISES[day];

  const filled = useMemo(
    () => exercises.map((ex) => draft[ex.id]?.some((s) => s.kg && s.reps) ?? false),
    [draft, exercises],
  );
  const filledCount = filled.filter(Boolean).length;

  function changeDay(next: DayKey) {
    setDay(next);
    setDraft(emptyDraft(next));
    setExIdx(0);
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
    const prevSession = isDemo ? null : getPrevSessionFor(day, -1);
    saveSession(session);
    setDraft(emptyDraft(day));
    setExIdx(0);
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

  const ex = exercises[exIdx];
  const lastLog = getLastExerciseLog(day, ex.id);
  const progress = exerciseHistory(sessions, ex.id);
  const history = (
    <SessionHistory sessions={sessions} onDelete={isDemo ? undefined : deleteSession} onDemo={startDemo} />
  );
  const backup = <HistoryBackup sessions={isDemo ? [] : sessions} onImport={importSessions} />;

  return (
    <div className="flex h-full flex-col gap-2.5 land:grid land:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] land:gap-3 desk:grid desk:grid-cols-[minmax(236px,28%)_minmax(0,1fr)_minmax(232px,25%)] desk:gap-4">
      <div className="flex min-h-0 flex-col gap-2.5 desk:gap-4">
        {tabs}
        <Panel className="flex flex-col p-2.5 land:flex-1 desk:flex-1 desk:p-3">
          <div className="grid shrink-0 grid-cols-3 gap-1 rounded-2xl bg-onpanel/10 p-1" role="group" aria-label="Tipo de día">
            {(Object.keys(EXERCISES) as DayKey[]).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={d === day}
                onClick={() => changeDay(d)}
                className={`display min-h-11 rounded-xl text-[16px] transition-colors ${
                  d === day ? 'bg-onpanel text-panel' : 'hover:bg-onpanel/10'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          {/* The exercises: numbers on small screens, names where there's room. */}
          <ol className="mt-2.5 grid grid-cols-6 gap-1.5 land:flex-1 land:grid-cols-3 desk:flex desk:flex-1 desk:flex-col desk:gap-1">
            {exercises.map((e, i) => (
              <li key={e.id} className="flex desk:min-h-9 desk:flex-1">
                <button
                  type="button"
                  aria-label={e.name}
                  aria-current={i === exIdx ? 'step' : undefined}
                  onClick={() => setExIdx(i)}
                  className={`flex min-h-11 w-full items-center justify-center gap-3 rounded-xl text-[16px] font-bold transition-colors desk:min-h-0 desk:justify-start desk:px-3 desk:text-left ${
                    i === exIdx ? 'bg-onpanel text-panel' : 'bg-onpanel/10 hover:bg-onpanel/20 desk:bg-transparent'
                  }`}
                >
                  {filled[i] ? (
                    <Icon name="check" className="size-5" />
                  ) : (
                    <span className="num w-5 text-center text-[18px]">{i + 1}</span>
                  )}
                  <span className="hidden min-w-0 desk:block">{e.name}</span>
                </button>
              </li>
            ))}
          </ol>

          <p className="mt-3 hidden shrink-0 items-baseline justify-between px-2 text-[15px] font-bold desk:flex">
            Ejercicios apuntados
            <span className="display text-[30px] tabular-nums">
              {filledCount}/{exercises.length}
            </span>
          </p>
        </Panel>
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5 desk:gap-4">
        <Card className="flex-1" key={ex.id}>
          <div className="flex shrink-0 items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="display text-[22px] text-balance desk:text-[32px]">{ex.name}</h1>
              <p className="mt-1 text-[14px] text-sub desk:text-[16px]">
                {isDemo ? (
                  <button type="button" onClick={endDemo} className="relative font-semibold text-accent after:absolute after:-inset-3">
                    Datos de ejemplo. Quitar
                  </button>
                ) : (
                  `${ex.sets} series`
                )}
                {!isDemo && lastLog && (
                  <>
                    {' · '}última vez <strong className="num text-text">{maxKg(lastLog.series).toLocaleString('es-ES')} kg</strong>
                  </>
                )}
              </p>
            </div>
            {sessions.length === 0 ? (
              <DemoButton onClick={startDemo} className="bg-surface3 hover:bg-surface3/70" />
            ) : (
              <div className="short:hidden tab:hidden roomy:hidden">
                <Sparkline values={progress.map((p) => p.kg)} />
              </div>
            )}
          </div>

          <div className={`${SET_GRID} mt-3 mb-1 shrink-0 text-center short:mt-2 land:mt-1 text-[13px] text-sub`}>
            <span />
            <span>kg</span>
            <span>reps</span>
            <span className="grid grid-cols-3">
              {FEEL_OPTIONS.map((o) => (
                <span key={o.feel}>{o.label}</span>
              ))}
            </span>
          </div>
          <div className="flex min-h-0 flex-1 flex-col gap-2 short:gap-1.5 land:gap-1 desk:gap-2.5 tab:flex-none roomy:flex-none">
            {draft[ex.id]?.map((set, sIdx) => {
              const last = lastLog?.series[sIdx];
              const done = Boolean(set.kg && set.reps);
              return (
                <div key={sIdx} className={`${SET_GRID} min-h-11 flex-1 grid-rows-1 land:min-h-10 tab:min-h-[54px] roomy:min-h-[62px]`}>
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
                    placeholder={last ? last.kg.toLocaleString('es-ES') : '–'}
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
                  <div className="grid h-full min-h-11 grid-cols-3 land:min-h-10 gap-0.5 rounded-xl bg-surface3 p-1">
                    {FEEL_OPTIONS.map((opt) => (
                      <button
                        key={opt.feel}
                        type="button"
                        aria-label={`Sensación: ${opt.label}`}
                        aria-pressed={set.feel === opt.feel}
                        onClick={() => updateSet(ex.id, sIdx, { feel: opt.feel })}
                        className={`flex items-center justify-center rounded-lg transition-colors ${
                          set.feel === opt.feel ? 'bg-bg text-accent' : 'text-sub hover:text-text'
                        }`}
                      >
                        <FeelIcon feel={opt.feel} />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          {/* Where the sets leave height to spare. */}
          <div className="mt-5 hidden min-h-0 flex-1 flex-col border-t border-surface3 pt-4 tab:flex roomy:flex">
            <ProgressChart points={progress} />
          </div>
        </Card>

        <div className="flex shrink-0 gap-1.5 min-[390px]:gap-2">
          {!isDesk && (
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="min-h-[52px] land:min-h-11 rounded-full bg-surface2 px-3 text-[14px] font-bold min-[390px]:px-4 min-[390px]:text-[15px] hover:bg-surface3"
            >
              Historial
            </button>
          )}
          {exIdx < exercises.length - 1 && (
            <button
              type="button"
              onClick={() => setExIdx(exIdx + 1)}
              className="flex min-h-[52px] land:min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-surface2 px-3 text-[14px] font-bold min-[390px]:px-4 min-[390px]:text-[15px] hover:bg-surface3"
            >
              Siguiente
              <Icon name="arrow" className="size-5 max-[359px]:hidden" />
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="flex min-h-[52px] land:min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-3 text-[14px] font-bold min-[390px]:px-4 min-[390px]:text-[15px] text-ink transition-transform active:scale-[0.98]"
          >
            <Icon name="check" className="size-5 max-[359px]:hidden" />
            Guardar
          </button>
        </div>
      </div>

      {isDesk && (
        <Card title="Historial">
          <div className="scroller -mx-1 min-h-0 flex-1 overflow-y-auto px-1">{history}</div>
          <div className="mt-3 shrink-0">{backup}</div>
        </Card>
      )}

      {historyOpen && !isDesk && (
        <Sheet title="Historial" onClose={() => setHistoryOpen(false)}>
          {history}
          <div className="mt-4">{backup}</div>
        </Sheet>
      )}

      {broskiMsg && (
        <Sheet title="Sesión guardada" onClose={() => setBroskiMsg(null)}>
          <p className="text-[15px] text-sub">Copia este mensaje para Broski y pégalo en Claude.ai.</p>
          <div className="mt-3 rounded-2xl bg-bg p-4 text-[14px] leading-relaxed whitespace-pre-wrap text-sub">
            {broskiMsg}
          </div>
          <button
            type="button"
            onClick={copyMsg}
            className={`sticky bottom-0 mt-3 flex min-h-[52px] land:min-h-11 w-full items-center justify-center gap-2.5 rounded-full text-[16px] font-bold text-ink transition-colors ${
              copied ? 'bg-green' : 'bg-accent'
            }`}
          >
            <Icon name={copied ? 'check' : 'copy'} className="size-5" />
            {copied ? 'Copiado. Pégalo en Claude.ai' : 'Copiar mensaje para Broski'}
          </button>
        </Sheet>
      )}
    </div>
  );
}

function DemoButton({ onClick, className }: { onClick: () => void; className: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 shrink-0 rounded-full px-4 text-[14px] font-bold whitespace-nowrap transition-colors ${className}`}
    >
      Ver un ejemplo
    </button>
  );
}

/** Without `onDelete` the sessions can only be read. */
function SessionHistory({
  sessions,
  onDelete,
  onDemo,
}: {
  sessions: Session[];
  onDelete?: (idx: number) => void;
  onDemo: () => void;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  if (sessions.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center py-8 text-center">
        <Icon name="dumbbell" className="size-10 text-accent" />
        <p className="mt-3 text-[17px] font-bold">Aún no hay sesiones</p>
        <p className="mt-1 text-[15px] text-sub">Apunta tu primer entreno y aquí verás cómo suben las cargas.</p>
        <DemoButton onClick={onDemo} className="mt-4 bg-surface3 hover:bg-surface3/70" />
      </div>
    );
  }

  return (
    <ul>
      {sessions.map((s, idx) => {
        const d = new Date(s.date);
        const time = d.toLocaleTimeString('es-ES', { hour: 'numeric', minute: '2-digit' });
        const totalSeries = s.exercises.reduce((acc, e) => acc + e.series.length, 0);
        const open = openIdx === idx;

        return (
          <li key={`${s.day}-${s.date}`} className="border-b border-surface3 last:border-b-0">
            <button
              type="button"
              aria-expanded={open}
              className="flex min-h-[60px] w-full items-center gap-3 desk:gap-1.5 roomy:gap-3 py-2 text-left -outline-offset-2"
              onClick={() => setOpenIdx(open ? null : idx)}
            >
              <span className={`display w-[60px] shrink-0 text-[17px] ${open ? 'text-accent' : ''}`}>{s.day}</span>
              <span className="min-w-0 flex-1 text-[14px] leading-snug text-sub">
                <span className="num block text-[15px] whitespace-nowrap text-text desk:text-[14px] roomy:text-[15px]">{shortDate(s.date)}</span>
                {time} · {totalSeries} {totalSeries === 1 ? 'serie' : 'series'}
              </span>
              <Icon
                name="chevron"
                className={`size-5 text-sub transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
              />
            </button>
            {open && (
              <div className="pb-4">
                {s.exercises.map((ex, exi) => {
                  const prev = sessions
                    .slice(idx + 1)
                    .find((ps) => ps.day === s.day && ps.exercises.some((e) => e.id === ex.id));
                  const prevEx = prev?.exercises.find((e) => e.id === ex.id);
                  const delta = prevEx ? maxKg(ex.series) - maxKg(prevEx.series) : null;
                  return (
                    <div key={exi} className="pb-3">
                      <div className="mb-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] font-bold">
                        {ex.name}
                        {delta !== null && <Delta kg={delta} />}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {ex.series.map((serie, si) => (
                          <span
                            key={si}
                            className="num flex items-center gap-1.5 rounded-lg bg-surface3 px-2 py-1 text-[15px]"
                          >
                            {serie.kg.toLocaleString('es-ES')} kg × {serie.reps}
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
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!confirm('¿Seguro que quieres borrar esta sesión?')) return;
                      onDelete(idx);
                      setOpenIdx(null);
                    }}
                    className="flex min-h-11 items-center gap-2 rounded-full bg-red-bg px-4 text-[14px] font-semibold text-red"
                  >
                    <Icon name="trash" className="size-[18px]" />
                    Borrar sesión
                  </button>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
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
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        onClick={exportSessions}
        disabled={sessions.length === 0}
        className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-surface3 px-3 text-[14px] font-semibold text-text transition-colors hover:bg-surface3/70 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <Icon name="download" className="size-[18px]" />
        Exportar
      </button>
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-surface3 px-3 text-[14px] font-semibold text-text transition-colors hover:bg-surface3/70"
      >
        <Icon name="upload" className="size-[18px]" />
        Importar
      </button>
      <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={handleFileChange} />
    </div>
  );
}
