import { useState } from 'react';
import plan from '../data/plan.json';
import type { GymDay, PlanData } from '../types/plan';
import type { DayKey } from '../types/diary';
import { Barbell } from '../components/art/Barbell';
import { GymDayCard } from '../components/GymDayCard';
import { Icon } from '../components/Icon';
import { Panel, SplitLayout } from '../components/Panel';
import { SectionLabel } from '../components/SectionLabel';
import { Segmented } from '../components/Segmented';
import { SessionLogger } from '../components/SessionLogger';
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

type View = 'rutina' | 'diario';

export function Gym() {
  const [view, setView] = useState<View>('rutina');
  const diary = useSessions();
  const next = nextTrainingDay(diary.sessions);

  return (
    <>
      <Segmented
        label="Vista de gym"
        value={view}
        onChange={setView}
        options={[
          { key: 'rutina', label: 'Rutina' },
          { key: 'diario', label: 'Diario' },
        ]}
      />
      {view === 'rutina' ? (
        <Routine next={next} onLog={() => setView('diario')} />
      ) : (
        <SessionLogger initialDay={next} diary={diary} />
      )}
    </>
  );
}

function Routine({ next, onLog }: { next: DayKey; onLog: () => void }) {
  const [openDays, setOpenDays] = useState<Partial<Record<DayKey, boolean>>>({});
  const day = DAYS[next];

  return (
    <SplitLayout
      aside={
        <>
          <Panel className="p-5 wide:p-6">
            <div className="h-[150px] wide:h-[190px]">
              <Barbell className="slide-in absolute -top-5 right-[-34px] h-[196px] wide:right-[-20px] wide:h-[236px]" />
            </div>
            <p className="text-[15px] font-semibold">Tu próximo entreno</p>
            <p className="display mt-1 text-[64px] leading-[0.88] wide:text-[84px]">{day.badge}</p>
            <p className="mt-3 text-[17px] font-bold">{day.title}</p>
            <p className="text-[15px]">
              {day.exercises.length} ejercicios · {day.duration}
            </p>
            <button
              type="button"
              onClick={onLog}
              className="mt-5 flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-onpanel px-5 text-[16px] font-bold text-panel transition-transform active:scale-[0.98]"
            >
              Apuntar sesión
              <Icon name="arrow" className="size-5" />
            </button>
          </Panel>
          <p className="mt-4 px-1 text-[14px] leading-relaxed text-sub">{data.gym.intro}</p>
        </>
      }
    >
      <SectionLabel>Los tres días</SectionLabel>
      {(Object.keys(DAYS) as DayKey[]).map((key) => (
        <GymDayCard
          key={key}
          day={DAYS[key]}
          isNext={key === next}
          open={openDays[key] ?? false}
          onToggle={() => setOpenDays((prev) => ({ ...prev, [key]: !prev[key] }))}
        />
      ))}

      <SectionLabel>Cuándo entrenar según el turno</SectionLabel>
      <div className="@container">
        <ul className="grid grid-cols-1 gap-x-8 rounded-card bg-surface px-4 py-1.5 @lg:grid-cols-2 @lg:px-6">
          {data.gym.schedule.map((row, i) => (
            <li key={i} className="flex items-center gap-3.5 border-b border-border py-3.5 last:border-b-0 @lg:nth-3:border-b-0">
              <Icon name={SHIFTS[i].icon} className="size-[22px] text-accent" />
              <div className="min-w-0">
                <div className="text-[14px] text-sub">{stripEmoji(row.key)}</div>
                <div className="text-[16px] font-bold">{row.val}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <SectionLabel>Progresión por fases</SectionLabel>
      <Phases />
    </SplitLayout>
  );
}

/** Each phase is one step higher than the last: the bar on the left grows with the load. */
function Phases() {
  const { phases } = data.gym;
  return (
    <ol className="rounded-card bg-surface px-4 wide:px-6">
      {phases.map((p, i) => (
        <li key={i} className="flex gap-5 border-b border-border py-5 last:border-b-0">
          <div className="flex h-[52px] shrink-0 items-end gap-[3px]" aria-hidden="true">
            {phases.map((_, b) => (
              <span
                key={b}
                className={`w-[7px] rounded-[2px] ${b <= i ? 'bg-accent' : 'bg-surface3'}`}
                style={{ height: `${((b + 1) / phases.length) * 100}%` }}
              />
            ))}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2.5">
              <span className="text-[17px] font-bold">{p.title}</span>
              <span className="num text-[15px] text-accent">{p.tag}</span>
            </div>
            <p className="mt-1 text-[15px] leading-relaxed text-sub">{p.desc}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
