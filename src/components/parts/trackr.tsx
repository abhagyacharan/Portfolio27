'use client';

import { useState, type CSSProperties } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import type { Demos } from '@/content/demos';
import { cn } from '@/lib/cn';
import { isRecord, oneRepMax, recordDays, type LoggedSet } from '@/lib/demos';
import { fillTemplate } from '@/lib/template';
import { Loose } from './Loose';

type Copy = Demos['trackr'];
const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
/** Trackr's plates: one colour per finished week. */
const PLATES = ['var(--trackr-red)', 'var(--trackr-blue)', 'var(--trackr-yellow)'];
const CARD = 'rounded-[14px] bg-trackr-card text-trackr-ink';

/** Trackr's logo: two plates and this week's, filling up. */
export function TrackrMark({ className }: { className?: string }) {
  return (
    <svg viewBox="4 36 248 184" aria-hidden="true" className={className}>
      <rect x={4} y={119} width={248} height={18} rx={9} fill="var(--trackr-soft)" />
      <rect x={20} y={36} width={56} height={184} rx={14} fill="var(--trackr-red)" />
      <rect x={86} y={36} width={56} height={184} rx={14} fill="var(--trackr-blue)" />
      <rect
        x={157.5}
        y={41.5}
        width={45}
        height={173}
        rx={8.5}
        fill="none"
        strokeWidth={11}
        stroke="var(--trackr-yellow)"
      />
      <path
        d="M152 82H208V206A14 14 0 0 1 194 220H166A14 14 0 0 1 152 206Z"
        fill="var(--trackr-yellow)"
      />
    </svg>
  );
}

/** The streak as a loaded bar: a plate per finished week, and this week's filling up. */
export function StreakCard({ copy, done }: { copy: Copy; done: number }) {
  // Trained on Monday and Thursday; a set logged now makes it Sunday too.
  const days = [0, 3, 6].slice(0, done);
  return (
    <div
      className={cn(
        CARD,
        'w-[min(330px,calc(100vw-64px))] px-4 pt-4 pb-3.5 shadow-[inset_0_0_0_1px_var(--trackr-well)]',
      )}
    >
      <div className="flex items-center gap-4 max-desk:gap-3">
        <svg
          viewBox="0 0 150 64"
          aria-hidden="true"
          className="h-16 w-[150px] shrink-0 max-desk:w-[128px]"
        >
          <g fill="var(--trackr-soft)">
            <rect y={29} width={150} height={6} rx={3} opacity={0.55} />
            <rect x={14} y={22} width={8} height={20} rx={2} />
          </g>
          {PLATES.map((fill, i) => (
            <g key={fill} transform={`translate(${26 + 20 * i} 0)`}>
              <rect y={2} width={17} height={60} rx={4} fill={fill} />
              <rect x={6.5} y={8} width={4} height={48} rx={2} fill="var(--trackr-bore)" />
            </g>
          ))}
          <rect
            x={87}
            y={3}
            width={15}
            height={58}
            rx={4}
            fill="none"
            stroke="var(--trackr-yellow)"
            strokeWidth={2}
            strokeDasharray="4 3"
          />
          <rect
            x={86}
            y={2}
            width={17}
            height={60}
            rx={4}
            fill="var(--trackr-yellow)"
            className="origin-bottom transition-transform duration-900 ease-spring [transform-box:fill-box]"
            style={{ transform: `scaleY(${done / copy.target})` }}
          />
        </svg>
        <span
          aria-hidden="true"
          className="flex flex-1 justify-between text-[12px] font-bold text-trackr-soft"
        >
          {LETTERS.map((letter, day) => (
            <span key={day} className="grid justify-items-center gap-1.5 leading-none">
              <i
                className={cn(
                  'size-3 rounded-full transition-colors duration-300',
                  days.includes(day)
                    ? 'bg-trackr-ink'
                    : 'shadow-[inset_0_0_0_1.5px_var(--trackr-soft)]',
                )}
              />
              {letter}
            </span>
          ))}
        </span>
      </div>
      <p className="mt-2 flex items-baseline justify-between text-[15px] text-trackr-soft">
        <b className="font-trackr text-[21px] leading-none font-extrabold text-trackr-ink">
          {copy.streak}
        </b>
        {fillTemplate(copy.week, { done: String(done), target: String(copy.target) })}
      </p>
    </div>
  );
}

/**
 * A logged set; with `pr` it is the record, in plate red. Once `beaten` it is a set like any other,
 * except loose in the hero, where it is still its picture.
 */
export function SetChip({ set, pr, beaten }: { set: LoggedSet; pr?: string; beaten?: boolean }) {
  return (
    <span
      className={cn(
        'flex h-[48px] w-max items-center gap-2 rounded-[8px] px-3 font-trackr text-[26px] leading-none font-extrabold whitespace-nowrap transition-[background-color] duration-500 loose:transition-none',
        pr && !beaten ? 'bg-trackr-red text-ledge-card' : 'bg-trackr-well text-trackr-ink',
        beaten && 'loose:bg-trackr-red loose:text-ledge-card',
      )}
    >
      {set.weight} × {set.reps}
      {pr ? (
        <span
          className={cn(
            'rounded-[7px] bg-ledge-card px-1.5 pt-[3px] pb-0.5 text-[17px] font-black tracking-[0.03em] text-trackr-red',
            beaten && 'hidden loose:block',
          )}
        >
          {pr}
        </span>
      ) : null}
    </span>
  );
}

/** A number with a button on both sides. Without `onChange` it is only a picture. */
export function Dial({
  name,
  value,
  step,
  max,
  copy,
  onChange,
}: {
  name: string;
  value: number;
  step: number;
  max: number;
  copy: Copy;
  onChange?: (value: number) => void;
}) {
  // A longer number is set smaller, so it keeps off the buttons.
  const digits = String(value).length;
  const set = (next: number) => onChange?.(Math.min(max, Math.max(step, next)));
  const button =
    'grid size-12 cursor-pointer touch-manipulation place-items-center rounded-full bg-trackr-bg transition-[scale] duration-400 ease-spring active:scale-85';
  return (
    <div className="grid grid-cols-2 items-center justify-items-center gap-y-1 rounded-[14px] bg-trackr-well p-3 text-trackr-ink desk:grid-cols-[48px_1fr_48px]">
      <p className="col-span-full text-center text-[15px] text-trackr-soft max-desk:text-[14px]">
        {name}
      </p>
      <p
        aria-live="polite"
        className="grid h-12 place-items-center overflow-hidden max-desk:col-span-full desk:col-start-2 desk:row-start-2 desk:h-16"
      >
        <span
          key={value}
          className={cn(
            'tick block font-trackr text-[46px] leading-none font-extrabold tracking-[-0.02em]',
            digits < 4
              ? 'desk:text-[62px]'
              : digits === 4
                ? 'desk:text-[45px]'
                : 'desk:text-[38px]',
          )}
        >
          {value}
        </span>
      </p>
      <button
        type="button"
        aria-label={fillTemplate(copy.less, { name })}
        onClick={() => set(value - step)}
        className={cn(button, 'desk:col-start-1 desk:row-start-2')}
      >
        <Minus aria-hidden="true" className="size-5" />
      </button>
      <button
        type="button"
        aria-label={fillTemplate(copy.more, { name })}
        onClick={() => set(value + step)}
        className={cn(button, 'desk:col-start-3 desk:row-start-2')}
      >
        <Plus aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}

const CHART = { w: 440, h: 104, pad: 11 };

/** How a lift has gone: its best of each day, the records in red, today last. */
function Trend({ days }: { days: number[] }) {
  const low = Math.min(...days);
  const span = Math.max(...days) - low || 1;
  const points = days.map((value, index) => ({
    x: CHART.pad + (index * (CHART.w - 2 * CHART.pad)) / (days.length - 1),
    y: CHART.h - CHART.pad - ((value - low) / span) * (CHART.h - 2 * CHART.pad),
  }));
  const records = recordDays(days);
  return (
    <svg viewBox={`0 0 ${CHART.w} ${CHART.h}`} aria-hidden="true" className="block w-full">
      <path d={`M0 ${CHART.h - 1}H${CHART.w}`} stroke="var(--trackr-well)" strokeWidth={2} />
      <path
        d={`M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`}
        pathLength={1}
        fill="none"
        stroke="var(--trackr-ink)"
        strokeWidth={3}
        strokeLinejoin="round"
        className="trend"
      />
      {points.map(({ x, y }, index) => {
        const last = index === points.length - 1;
        return records[index] || last ? (
          <circle
            key={index}
            cx={x}
            cy={y}
            r={last ? 8 : 5.5}
            fill={records[index] ? 'var(--trackr-red)' : 'var(--trackr-ink)'}
            stroke="var(--trackr-card)"
            strokeWidth={3}
          />
        ) : null;
      })}
    </svg>
  );
}

/** Sets that can be logged of one exercise: after that it is enough for today. */
const MOST_SETS = 8;

type Extra = LoggedSet & { id: number; pr: boolean };
const written = ({ weight, reps }: LoggedSet) => `${weight} × ${reps}`;

/** The sets logged here; only the latest record is one, as it beat the others. */
function Logged({ sets, record, pr }: { sets: Extra[]; record?: number; pr: string }) {
  return sets.map((set, index) => (
    <li
      key={set.id}
      className={cn(set.pr ? 'stamp' : 'tick', index < sets.length - 1 && 'max-desk:hidden')}
    >
      <SetChip set={set} pr={set.id === record ? pr : undefined} />
    </li>
  ));
}

/**
 * Trackr, small enough to use here: pick an exercise of today's workout, see how it has gone, set the
 * weight and the reps and log it. A set that beats the ones before turns red and lifts the line. A phone
 * has the first exercise only.
 */
export function TrackrDemo({ copy }: { copy: Copy }) {
  const [open, setOpen] = useState(0);
  const [dials, setDials] = useState<LoggedSet[]>(copy.exercises.map(({ from }) => from));
  /** The sets logged here, by exercise. */
  const [extras, setExtras] = useState<Extra[][]>(copy.exercises.map(() => []));
  const [habits, setHabits] = useState(copy.habits.map((habit) => habit.done));
  const done = copy.done + (extras.some((list) => list.length > 0) ? 1 : 0);

  /** Today's sets of an exercise. The first one already had some; its record is the loose part. */
  const today = (index: number): LoggedSet[] => [
    ...(index === 0 ? [...copy.logged, copy.start] : copy.exercises[index]!.today),
    ...extras[index]!,
  ];
  const latestRecord = (index: number) => extras[index]!.findLast((set) => set.pr)?.id;
  const exercise = copy.exercises[open]!;
  const dial = dials[open]!;
  const sets = today(open);
  const days = [...exercise.trend, Math.max(...sets.map(oneRepMax))];
  const enough = extras[open]!.length >= MOST_SETS;
  const best = Math.round(Math.max(...days) * 10) / 10;

  const turn = (change: Partial<LoggedSet>) =>
    setDials((list) => list.map((item, i) => (i === open ? { ...item, ...change } : item)));
  const log = () => {
    if (enough) return;
    const pr = isRecord(dial, [exercise.last, ...sets]);
    // Trackr buzzes on a record; so does this, on phones that can.
    if (pr) navigator.vibrate?.([18, 40, 30]);
    setExtras((all) =>
      all.map((list, i) =>
        i === open ? [...list, { ...dial, id: (list.at(-1)?.id ?? 0) + 1, pr }] : list,
      ),
    );
  };
  const row = 'col-start-1 row-start-1 flex flex-wrap content-start gap-2';

  return (
    <div
      role="group"
      aria-label={copy.label}
      className="trackr-floor stage bg-trackr-bg p-3 text-trackr-ink edge [--focus:var(--trackr-yellow)] desk:flex desk:min-h-(--tall) desk:flex-col desk:p-7"
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 desk:grow desk:grid-cols-[330px_minmax(0,1fr)] desk:gap-6">
        <div className="flex flex-col gap-3 desk:gap-3.5">
          <div className="flex items-end gap-3 px-1 pt-1">
            <p className="font-trackr text-[56px] leading-[0.8] font-black tracking-[-0.01em] uppercase desk:text-[92px]">
              {copy.split}
            </p>
            <div className="text-[15px] leading-tight whitespace-nowrap text-trackr-soft">
              <p>{copy.day}</p>
              <p className="mt-1 flex items-center gap-1.5 font-medium text-trackr-ink">
                <svg viewBox="0 0 14 14" aria-hidden="true" className="size-3.5 fill-trackr-blue">
                  <rect y={8} width={3.5} height={6} rx={1} />
                  <rect x={5.25} y={4} width={3.5} height={10} rx={1} />
                  <rect x={10.5} width={3.5} height={14} rx={1} />
                </svg>
                <span className="sr-only">{copy.ready.title}: </span>
                {copy.ready.word}
              </p>
            </div>
          </div>
          <Loose id="trackr-streak" className="max-desk:mx-auto desk:mt-1">
            <StreakCard copy={copy} done={done} />
          </Loose>
          <ul className="grid grid-cols-2 gap-2 max-desk:hidden">
            {copy.habits.map((habit, index) => (
              <li
                key={habit.name}
                className="assemble"
                style={
                  {
                    '--dx': `${index % 2 ? 40 : -50}px`,
                    '--dr': `${index % 2 ? 6 : -5}deg`,
                  } as CSSProperties
                }
              >
                <button
                  type="button"
                  aria-pressed={habits[index]}
                  onClick={() => setHabits((list) => list.map((on, i) => (i === index ? !on : on)))}
                  className={cn(
                    CARD,
                    'flex min-h-12 w-full cursor-pointer items-center gap-2 px-3 text-left text-[15px] transition-[scale] duration-400 ease-spring active:scale-95',
                  )}
                >
                  <span
                    className={cn(
                      'grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-200',
                      habits[index]
                        ? 'bg-trackr-green text-trackr-bg'
                        : 'shadow-[inset_0_0_0_1.75px_var(--trackr-soft)]',
                    )}
                  >
                    <Check
                      aria-hidden="true"
                      strokeWidth={3}
                      className={cn(
                        'size-3.5 transition-[scale] duration-400 ease-spring',
                        !habits[index] && 'scale-0',
                      )}
                    />
                  </span>
                  <span className="min-w-0 leading-tight">{habit.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <ul
            aria-label={copy.workout}
            className={cn(CARD, 'flex grow flex-col overflow-hidden p-1 max-desk:hidden')}
          >
            {copy.exercises.map(({ name, last }, index) => {
              const top = [last, ...today(index)].reduce((a, b) =>
                oneRepMax(b) > oneRepMax(a) ? b : a,
              );
              return (
                <li key={name} className="flex grow">
                  <button
                    type="button"
                    aria-pressed={index === open}
                    onClick={() => setOpen(index)}
                    className={cn(
                      'flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-[11px] px-3 text-left text-[16px] font-medium transition-colors duration-200',
                      index === open ? 'bg-trackr-well' : 'text-trackr-soft hover:text-trackr-ink',
                    )}
                  >
                    {name}
                    <span
                      className={cn(
                        'font-trackr text-[21px] leading-none font-extrabold whitespace-nowrap',
                        index === open && 'text-trackr-yellow',
                      )}
                    >
                      {written(top)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className={cn(CARD, 'flex flex-col rounded-[20px] p-3.5 desk:p-6')}>
          <div className="flex items-start justify-between gap-4 px-1">
            <div>
              <p
                aria-live="polite"
                className="text-[18px] leading-tight font-semibold tracking-[-0.02em] desk:text-[20px]"
              >
                {exercise.name}
              </p>
              <p className="mt-1 flex flex-wrap gap-x-3 text-[15px] text-trackr-soft">
                {copy.best}
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap max-desk:hidden">
                  <i className="size-2.5 rounded-full bg-trackr-red" />
                  {copy.record}
                </span>
              </p>
            </div>
            <p className="flex items-baseline gap-1.5 text-[15px] whitespace-nowrap text-trackr-soft">
              <b
                key={`${open}-${best}`}
                className="tick font-trackr text-[46px] leading-[0.9] font-extrabold text-trackr-ink"
              >
                {best}
              </b>
              {copy.kg}
            </p>
          </div>
          <div className="mt-3 px-1">
            <Trend key={open} days={days} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5 desk:mt-4">
            <Loose id="trackr-weight" wide>
              <Dial
                name={fillTemplate(copy.weight, { unit: exercise.unit })}
                value={dial.weight}
                step={exercise.step}
                max={exercise.max}
                copy={copy}
                onChange={(weight) => turn({ weight })}
              />
            </Loose>
            <Dial
              name={copy.reps}
              value={dial.reps}
              step={1}
              max={30}
              copy={copy}
              onChange={(reps) => turn({ reps })}
            />
          </div>
          <p className="mt-4 px-1 text-[15px] text-trackr-soft max-desk:hidden">{copy.sets}</p>
          <div className="mt-3 grid min-h-12 desk:mt-2 desk:mb-4">
            {/* Always there, so the record that hangs in the hero has a place to come home to. */}
            <ul className={cn(row, open !== 0 && 'invisible')}>
              {/* As many as fit one line: those logged here take the place of the first ones. */}
              {copy.logged.slice(extras[0]!.length && extras[0]!.length + 1).map((set) => (
                // A phone has one line for them: the one before the record, then the latest.
                <li
                  key={written(set)}
                  className={cn(
                    'max-desk:hidden',
                    extras[0]!.length === 0 && 'max-desk:nth-3:block',
                  )}
                >
                  <SetChip set={set} />
                </li>
              ))}
              <li>
                <Loose id="trackr-pr">
                  <SetChip set={copy.start} pr={copy.pr} beaten={latestRecord(0) !== undefined} />
                </Loose>
              </li>
              <Logged sets={extras[0]!.slice(-2)} record={latestRecord(0)} pr={copy.pr} />
            </ul>
            {open === 0 ? null : (
              <ul className={row}>
                {exercise.today.slice(extras[open]!.length).map((set) => (
                  <li key={written(set)}>
                    <SetChip set={set} />
                  </li>
                ))}
                <Logged sets={extras[open]!.slice(-3)} record={latestRecord(open)} pr={copy.pr} />
              </ul>
            )}
          </div>
          <button
            type="button"
            onClick={log}
            aria-disabled={enough}
            className="mt-3 h-[52px] shrink-0 cursor-pointer rounded-[14px] bg-trackr-yellow text-[20px] font-bold text-trackr-bg transition-[scale] duration-500 ease-spring active:scale-[0.97] aria-disabled:cursor-default aria-disabled:bg-trackr-well aria-disabled:text-trackr-soft desk:mt-auto desk:h-15"
          >
            {enough ? copy.enough : copy.log}
          </button>
        </div>
      </div>
    </div>
  );
}
