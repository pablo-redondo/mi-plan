import { useState } from 'react';
import plan from '../data/plan.json';
import type { GymDay, PlanData } from '../types/plan';
import type { DayKey } from '../types/diary';
import { Barbell } from '../components/art/Barbell';
import { Card } from '../components/Card';
import { DayColumn } from '../components/DayColumn';
import { GymDayDetail } from '../components/GymDayDetail';
import { Icon } from '../components/Icon';
import { Panel } from '../components/Panel';
import { Segmented } from '../components/Segmented';
import { SessionLogger } from '../components/SessionLogger';
import { Sheet } from '../components/Sheet';
import { useIsDesk } from '../hooks/useIsDesk';
import { useSessions } from '../hooks/useSessions';
import { SHIFTS } from '../lib/shifts';
import { stripEmoji } from '../lib/text';
import { nextTrainingDay } from '../lib/training';

const data = plan as unknown as PlanData;
const DAYS: Record<DayKey, GymDay> = {
  PUSH: data.gym.days.gA,
  PULL: data.gym.days.gB,
  LEGS: data.gym.days.gC,
};

type View = 'rutina' | 'calendario' | 'diario';

export function Gym() {
  const [view, setView] = useState<View>('rutina');
  const diary = useSessions();
  const next = nextTrainingDay(diary.sessions);

  const tabs = (
    <Segmented
      label="Vista de gym"
      value={view}
      onChange={setView}
      options={[
        { key: 'rutina', label: 'Rutina' },
        { key: 'calendario', label: 'Calendario' },
        { key: 'diario', label: 'Diario' },
      ]}
    />
  );

  if (view === 'diario') return <SessionLogger initialDay={next} diary={diary} tabs={tabs} />;
  if (view === 'calendario') return <Calendar tabs={tabs} />;
  return <Routine next={next} tabs={tabs} onLog={() => setView('diario')} />;
}

function Routine({ next, tabs, onLog }: { next: DayKey; tabs: React.ReactNode; onLog: () => void }) {
  const [picked, setPicked] = useState<DayKey | null>(null);
  const isDesk = useIsDesk();
  const day = DAYS[next];

  return (
    <div className="flex h-full flex-col gap-2.5 land:grid land:grid-cols-2 land:gap-3 desk:grid desk:grid-cols-[minmax(280px,27%)_minmax(0,1fr)] desk:gap-4">
      <div className="flex min-h-0 flex-[5] flex-col gap-2.5 desk:gap-4">
        {tabs}
        <Panel className="@container flex min-h-[200px] flex-1 flex-col p-4 desk:p-6">
          <div className="min-h-0 flex-1 tab:relative land:relative desk:relative">
            <Barbell className="slide-in absolute top-4 right-[-34px] h-[124px] overflow-hidden tab:-top-[18%] tab:h-[118%] tab:max-h-[340px] tab:overflow-visible land:-top-[18%] land:h-[118%] land:overflow-visible desk:overflow-visible desk:top-0 desk:h-full desk:max-h-none desk:w-[calc(100%+34px)]" />
          </div>
          <div className="relative shrink-0 pt-3">
            <p className="text-[15px] font-semibold">Tu próximo entreno</p>
            <p className="display mt-1 text-[52px] leading-none desk:text-[clamp(56px,25cqw,150px)] desk:leading-[0.9]">{day.badge}</p>
            <p className="mt-2 text-[16px] font-bold roomy:text-[20px]">{day.title}</p>
            <p className="text-[14px]">
              {day.exercises.length} ejercicios · {day.duration}
            </p>
            <button
              type="button"
              onClick={onLog}
              className="mt-3 flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-onpanel px-5 text-[16px] font-bold text-panel transition-transform active:scale-[0.98] desk:mt-5"
            >
              Apuntar sesión
              <Icon name="arrow" className="size-5" />
            </button>
          </div>
        </Panel>
      </div>

      {isDesk ? (
        <div className="grid min-h-0 grid-cols-3 gap-3">
          {(Object.keys(DAYS) as DayKey[]).map((key) => (
            <DayColumn key={key} day={DAYS[key]} isNext={key === next} onOpen={() => setPicked(key)} />
          ))}
        </div>
      ) : (
        <div className="grid min-h-0 min-w-0 flex-[4] gap-2 tab:grid-cols-3">
          {(Object.keys(DAYS) as DayKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setPicked(key)}
                className="flex min-h-[60px] items-center gap-3 rounded-card bg-surface px-4 py-2.5 text-left transition-colors hover:bg-surface2 tab:items-start"
              >
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className={`display text-[26px] leading-none ${key === next ? 'text-accent' : ''}`}>
                      {key}
                    </span>
                    {key === next && <span className="text-[13px] font-bold text-accent">Te toca</span>}
                  </span>
                  <span className="mt-1 block text-[14px] leading-tight text-sub">
                    {DAYS[key].title}
                  </span>
                  {/* Tablets have room to preview the day. */}
                  <span className="mt-3 hidden flex-col gap-1.5 text-[14px] leading-tight tab:flex">
                    {DAYS[key].exercises.map((ex) => (
                      <span key={ex.name}>{ex.name}</span>
                    ))}
                  </span>
                </span>
                <Icon name="chevron" className="size-5 -rotate-90 text-sub" />
              </button>
          ))}
        </div>
      )}

      {picked && (
        <Sheet title={`${DAYS[picked].badge} · ${DAYS[picked].duration}`} onClose={() => setPicked(null)}>
          <GymDayDetail day={DAYS[picked]} />
        </Sheet>
      )}
    </div>
  );
}

function Calendar({ tabs }: { tabs: React.ReactNode }) {
  const { schedule } = data.gym;
  const [phasesOpen, setPhasesOpen] = useState(false);
  const isDesk = useIsDesk();
  return (
    <div className="flex h-full flex-col gap-2.5 land:grid land:grid-cols-2 land:gap-3 desk:grid desk:grid-cols-[minmax(300px,30%)_minmax(0,1fr)] desk:gap-4">
      <div className="flex min-h-0 flex-col gap-2.5 tab:flex-1 desk:gap-4">
        {tabs}
        <Panel className="flex flex-1 flex-col p-4 desk:p-6">
          <h1 className="display shrink-0 text-[24px] desk:text-[32px]">Cuándo entrenar</h1>
                    <ul className="mt-2 grid flex-1 grid-cols-2 gap-x-4 tab:flex tab:flex-col land:flex land:flex-col desk:flex desk:flex-col">
            {schedule.map((row, i) => (
              <li
                key={i}
                className="flex flex-1 items-start gap-2.5 border-t border-onpanel/20 py-1.5 tab:items-center tab:gap-3.5 land:items-center desk:items-center desk:gap-3.5"
              >
                <Icon name={SHIFTS[i].icon} className="size-5 tab:size-6 desk:size-8" />
                <div className="min-w-0">
                  <div className="text-[14px] leading-tight">{stripEmoji(row.key)}</div>
                  <div className="text-[15px] leading-tight font-bold tab:text-[16px] desk:text-[18px]">{row.val}</div>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Card
        title={isDesk ? undefined : 'Progresión por fases'}
        className="flex-1"
        action={
          <button
            type="button"
            onClick={() => setPhasesOpen(true)}
            className="hidden min-h-9 shrink-0 rounded-full bg-surface3 px-3.5 text-[14px] font-bold whitespace-nowrap short:block land:block"
          >
            Ver detalle
          </button>
        }
      >
        {isDesk ? <PhaseStairs /> : <PhaseList brief />}
      </Card>

      {phasesOpen && (
        <Sheet title="Progresión por fases" onClose={() => setPhasesOpen(false)}>
          <PhaseList />
        </Sheet>
      )}
    </div>
  );
}

/** Each phase is one step higher than the last: the bars grow with the load. `brief` drops the text on short phones. */
function PhaseList({ brief = false }: { brief?: boolean }) {
  const { phases } = data.gym;
  return (
    <ol className="flex flex-1 flex-col">
      {phases.map((p, i) => (
        <li key={i} className="flex flex-1 items-center gap-4 border-b border-border py-1.5 last:border-b-0 short:py-1 desk:gap-7">
          <div className="flex h-11 shrink-0 short:h-8 items-end gap-[3px] desk:h-20 desk:gap-1.5" aria-hidden="true">
            {phases.map((_, b) => (
              <span
                key={b}
                className={`w-[6px] rounded-[2px] desk:w-3 desk:rounded-[4px] ${b <= i ? 'bg-accent' : 'bg-surface3'}`}
                style={{ height: `${((b + 1) / phases.length) * 100}%` }}
              />
            ))}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2.5">
              <span className="text-[16px] font-bold desk:text-[20px]">{p.title}</span>
              <span className="num text-[15px] text-accent">{p.tag}</span>
            </div>
            <p
              className={`mt-0.5 text-[14px] leading-snug text-sub desk:text-[16px] desk:leading-normal ${brief ? 'short:hidden land:hidden' : ''}`}
            >
              {p.desc}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Desktop: the phases as a staircase that fills the card, one step per phase. */
function PhaseStairs() {
  const { phases, intro } = data.gym;
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {/* Sits in the corner the lower steps leave free. */}
      <div className="absolute top-0 left-0 w-[47%]">
        <h2 className="display text-[26px] text-balance roomy:text-[40px]">Progresión por fases</h2>
        <p className="mt-2 text-[14px] leading-snug text-sub roomy:mt-3 roomy:text-[17px]">{intro}</p>
      </div>
      <ol className="grid min-h-0 flex-1 grid-cols-4 gap-3">
        {phases.map((p, i) => (
          <li key={i} className="flex min-h-0 flex-col justify-end">
            <h3 className="text-[17px] leading-tight font-bold roomy:text-[21px]">{p.title}</h3>
            <p className="mt-1.5 text-[14px] leading-snug text-sub roomy:text-[16px]">{p.desc}</p>
            <div
              className={`grow-up mt-3 flex shrink-0 items-end rounded-2xl p-4 ${
                i === phases.length - 1 ? 'bg-accent text-ink' : 'bg-surface3'
              }`}
              style={{ height: `${16 + i * 16}%`, animationDelay: `${i * 90}ms` }}
            >
              <span className="num text-[24px] leading-none roomy:text-[34px]">{p.tag}</span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
