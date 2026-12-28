'use client';

import { useEffect, useRef, useState } from 'react';
import { Car, Check, MonitorSmartphone, Plus, ShoppingBasket } from 'lucide-react';
import type { Demos } from '@/content/demos';
import { cn } from '@/lib/cn';
import { formatRupees, withTask, type Task, type Todo } from '@/lib/demos';
import { fillTemplate } from '@/lib/template';
import { Tasks } from './ledge-tasks';
import { Loose } from './Loose';

type Copy = Demos['ledge'];
const CARD = 'rounded-[20px] bg-ledge-card text-ledge-ink shadow-[0_1px_2px_rgb(16_24_16/0.07)]';
/** Enough for one day; more of them would push the first ones out. */
const MOST_TASKS = 10;
const ICONS = [Car, MonitorSmartphone, ShoppingBasket];

/** The L standing on the double rule an accountant draws under a total. */
export function LedgeMark({ className }: { className?: string }) {
  return (
    <svg viewBox="6 4 20 24" aria-hidden="true" className={className}>
      <path d="M6 4h4v12h16v4H6z" fill="currentColor" />
      <path d="M6 24h20v4H6z" fill="var(--ledge-orange)" />
    </svg>
  );
}

/** A number that runs to its new value instead of jumping there. */
function Running({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    if (start === value) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const began = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = calm ? 1 : Math.min(1, (now - began) / 700);
      const next = start + (value - start) * (1 - (1 - t) ** 4);
      from.current = next;
      setShown(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{formatRupees(shown)}</>;
}

const PLUS =
  'grid size-[76px] place-items-center rounded-full bg-ledge-orange text-ledge-card shadow-[0_18px_34px_-12px_rgb(204_66_11/0.75)]';

/** Only the look of the orange button, for the hero. */
export function PlusPicture() {
  return (
    <span className={PLUS}>
      <Plus className="size-8" strokeWidth={2.25} />
    </span>
  );
}

export function SafeToSpend({ copy, remaining }: { copy: Copy['safe']; remaining: number }) {
  const used = Math.round((1 - remaining / copy.budget) * 100);
  const [before, after] = copy.left.split('{amount}');
  return (
    <div
      className={cn(CARD, 'w-[290px] p-5 max-desk:w-[min(326px,calc(100vw-64px))] max-desk:p-4')}
    >
      <div className="flex items-center justify-between">
        <p className="text-[15px] font-semibold">{copy.title}</p>
        <p className="rounded-full bg-ledge-good-bg px-2.5 py-1 text-[13px] leading-none font-medium text-ledge-good">
          {copy.status}
        </p>
      </div>
      <p className="mt-4 text-[31px] leading-none font-semibold tracking-[-0.045em] tabular-nums max-desk:mt-3">
        {before}
        <Running value={remaining} />
        {after}
      </p>
      <p className="mt-2.5 text-[14px] leading-snug text-ledge-soft max-desk:hidden">
        {fillTemplate(copy.perDay, {
          amount: formatRupees(remaining / copy.days),
          days: String(copy.days),
        })}
      </p>
      <span className="mt-3.5 block h-[7px] overflow-hidden rounded-full bg-ledge-well">
        <span
          className="block h-full origin-left rounded-full bg-ledge-orange transition-transform duration-700 ease-spring"
          style={{ transform: `scaleX(${used / 100})` }}
        />
      </span>
      <p className="mt-2 text-[14px] leading-snug text-ledge-soft tabular-nums">
        {fillTemplate(copy.used, { percent: String(used), budget: formatRupees(copy.budget) })}
      </p>
    </div>
  );
}

/** How the day was. Without `onPick` it is only a picture. */
export function MoodPicker({
  copy,
  chosen,
  onPick,
}: {
  copy: Copy['journal'];
  chosen: number;
  onPick?: (index: number) => void;
}) {
  return (
    <div
      role="group"
      aria-label={copy.mood}
      className="relative grid h-12 w-[min(310px,calc(100vw-96px))] grid-cols-5 rounded-full bg-ledge-well p-1 text-[clamp(12.5px,3.7vw,14px)] font-medium text-ledge-soft shadow-[0_1px_3px_rgb(16_24_16/0.18)] desk:text-[15px]"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 w-[calc((100%-8px)/5)] rounded-full bg-ledge-card shadow-[0_1px_3px_rgb(16_24_16/0.2)] transition-transform duration-600 ease-spring"
        style={{ transform: `translateX(${chosen * 100}%)` }}
      />
      {copy.moods.map((mood, index) => (
        <button
          key={mood}
          type="button"
          tabIndex={onPick ? undefined : -1}
          aria-pressed={index === chosen}
          onClick={() => onPick?.(index)}
          className={cn(
            'relative cursor-pointer rounded-full transition-colors duration-200 before:absolute before:inset-x-0 before:-inset-y-0.5',
            index === chosen && 'font-semibold text-ledge-ink',
          )}
        >
          {mood}
        </button>
      ))}
    </div>
  );
}

type Capture = { step: 'idle' } | { step: 'listening'; words: number } | { step: 'check' };
const BARS = [0.5, 1, 0.65, 0.9, 0.4, 0.8, 0.55];

/**
 * Ledge, small enough to use here: the money, the tasks and the journal of one day. Hold the orange
 * button (or just press it) and it hears an expense or a task, shows it, and only saves it when told
 * to. The spoken lines are examples: nothing is recorded. A phone gets less of it: what can be used.
 */
export function LedgeDemo({ copy }: { copy: Copy }) {
  const [remaining, setRemaining] = useState(copy.safe.remaining);
  const [items, setItems] = useState(copy.breakdown.items);
  const [mood, setMood] = useState(copy.journal.chosen);
  const [tasks, setTasks] = useState<Todo[]>(() =>
    copy.tasks.items.map((task, id) => ({ ...task, id })),
  );
  const [turn, setTurn] = useState(0);
  const [capture, setCapture] = useState<Capture>({ step: 'idle' });
  const [touched, setTouched] = useState(false);
  const save = useRef<HTMLButtonElement>(null);

  const line = copy.voice.lines[turn % copy.voice.lines.length]!;
  const words = line.say.split(' ');
  const most = Math.max(...items.map((item) => item.amount));

  useEffect(() => {
    if (capture.step !== 'listening') return;
    const done = capture.words >= words.length;
    const timer = window.setTimeout(
      () => setCapture(done ? { step: 'check' } : { step: 'listening', words: capture.words + 1 }),
      done ? 650 : 270,
    );
    return () => window.clearTimeout(timer);
  }, [capture, words.length]);

  useEffect(() => {
    if (capture.step === 'check') save.current?.focus({ preventScroll: true });
  }, [capture.step]);

  const begin = () => {
    setTouched(true);
    setCapture((now) => (now.step === 'idle' ? { step: 'listening', words: 0 } : now));
  };
  const addTask = (task: Task) => setTasks((list) => withTask(list, task, MOST_TASKS));
  const finish = (keep: boolean) => {
    if (keep && 'task' in line) {
      addTask(line.task);
    } else if (keep && 'amount' in line) {
      // What is not there cannot be spent.
      const spent = Math.min(line.amount, remaining);
      setRemaining((value) => value - spent);
      setItems((list) =>
        list.map((item, index) =>
          index === line.category ? { ...item, amount: item.amount + spent } : item,
        ),
      );
    }
    if (keep) navigator.vibrate?.(12);
    setTurn((value) => value + 1);
    setCapture({ step: 'idle' });
  };

  return (
    <div
      role="group"
      aria-label={copy.label}
      className="stage bg-ledge-bg p-3 text-ledge-ink [--focus:var(--ledge-ink)] desk:flex desk:min-h-(--tall) desk:flex-col desk:p-6"
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 desk:grow desk:grid-cols-[290px_minmax(0,1fr)] desk:grid-rows-[auto_minmax(0,1fr)] desk:gap-4 min-[75rem]:grid-cols-[290px_minmax(0,1fr)_minmax(0,1.08fr)]">
        <Loose id="ledge-safe" className="max-desk:mx-auto">
          <SafeToSpend copy={copy.safe} remaining={remaining} />
        </Loose>
        <div
          className={cn(
            CARD,
            'assemble hidden px-5 py-4 [--dr:-5deg] [--dx:-60px] min-[75rem]:block',
          )}
        >
          <p className="text-[15px] font-semibold">{copy.breakdown.title}</p>
          <ul className="mt-3 flex flex-col gap-3">
            {items.map((item, index) => {
              const Icon = ICONS[index % ICONS.length]!;
              return (
                <li key={item.name}>
                  <p className="flex items-center gap-2.5 text-[15px] font-medium">
                    <Icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />
                    {item.name}
                    <span className="ml-auto tabular-nums">
                      <Running value={item.amount} />
                    </span>
                  </p>
                  <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-ledge-well">
                    <span
                      className="block h-full origin-left rounded-full bg-ledge-ink transition-transform duration-900 ease-spring"
                      style={{ transform: `scaleX(${item.amount / most})` }}
                    />
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <Tasks
          copy={copy.tasks}
          tasks={tasks}
          onTick={(id) =>
            setTasks((list) =>
              list.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
            )
          }
          onAdd={addTask}
          className={cn(
            CARD,
            'p-4 desk:p-5 min-[75rem]:col-start-2 min-[75rem]:row-span-2 min-[75rem]:row-start-1 min-[75rem]:p-6',
          )}
        />

        <div
          className={cn(
            CARD,
            'relative flex flex-col p-4 max-desk:pb-[88px] desk:col-start-2 desk:row-span-2 desk:row-start-1 desk:p-7 min-[75rem]:col-start-3',
          )}
        >
          <LedgeMark className="absolute top-7 right-7 h-6 max-desk:hidden" />
          <p className="text-[15px] text-ledge-soft max-desk:hidden">{copy.journal.today}</p>
          <p className="text-[20px] leading-none font-semibold tracking-[-0.035em] desk:mt-1 desk:text-[30px] desk:tracking-[-0.045em]">
            {copy.journal.date}
          </p>
          <Loose id="ledge-mood" className="mt-3.5 max-desk:mx-auto desk:mt-6">
            <MoodPicker copy={copy.journal} chosen={mood} onPick={setMood} />
          </Loose>
          <p className="mt-7 max-w-[23em] text-[24px] leading-[1.42] tracking-[-0.015em] max-desk:hidden">
            {copy.journal.entry}
          </p>
        </div>
      </div>

      <div className="absolute right-6 bottom-6 desk:right-11 desk:bottom-11">
        <p
          aria-hidden="true"
          className={cn(
            'absolute top-1/2 right-[76px] -translate-y-1/2 rounded-full bg-ledge-bg px-4 py-2 text-[15px] leading-none font-medium whitespace-nowrap text-ledge-ink transition-opacity duration-300 desk:right-[92px]',
            touched && 'opacity-0',
          )}
        >
          {copy.hint}
        </p>
        <div
          aria-live="polite"
          className={cn(
            'absolute right-0 bottom-[calc(100%+16px)] w-[min(330px,calc(100vw-88px))] origin-bottom-right rounded-[22px] bg-ledge-ink p-5 text-ledge-card transition-[opacity,scale,visibility] duration-450 ease-spring [--focus:var(--ledge-card)]',
            capture.step === 'idle' && 'invisible scale-75 opacity-0 duration-200 ease-out-soft',
          )}
        >
          <div className="flex items-center justify-between text-[14px] opacity-80">
            <p>{capture.step === 'check' ? copy.voice.check : copy.voice.listening}</p>
            <span
              aria-hidden="true"
              className={cn(
                'voice-bars flex h-5 items-center gap-[3px] text-ledge-orange',
                capture.step !== 'listening' && 'invisible',
              )}
            >
              {BARS.map((height, i) => (
                <span
                  key={i}
                  className="block w-[3px] rounded-full bg-current"
                  style={{ height: `${height * 100}%`, animationDelay: `${i * -130}ms` }}
                />
              ))}
            </span>
          </div>
          <p className="mt-3 min-h-[2.4em] text-[22px] leading-[1.2] font-medium tracking-[-0.03em]">
            {words.map((word, index) => (
              <span
                key={`${turn}-${index}`}
                className={cn(
                  'transition-opacity duration-200',
                  capture.step === 'listening' && index >= capture.words && 'opacity-0',
                )}
              >
                {word}{' '}
              </span>
            ))}
          </p>
          <div
            className={cn(
              'grid transition-[grid-template-rows,opacity,visibility] duration-400 ease-out-soft',
              capture.step === 'check'
                ? 'grid-rows-[1fr] opacity-100'
                : 'invisible grid-rows-[0fr] opacity-0',
            )}
          >
            <div className="-mx-1 -mb-1 overflow-hidden px-1 pb-1">
              <p className="mt-2 flex items-baseline justify-between gap-3 border-t border-ledge-card/20 pt-3 text-[15px]">
                <b className="text-[26px] leading-none font-semibold tracking-[-0.04em]">
                  {'task' in line ? line.task.when : formatRupees(line.amount)}
                </b>
                {'task' in line ? line.task.list : items[line.category]?.name}
              </p>
              <div className="mt-4 flex gap-2 text-[15px] font-semibold">
                <button
                  ref={save}
                  type="button"
                  onClick={() => finish(true)}
                  className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-ledge-orange text-ledge-ink transition-[scale] duration-300 ease-spring active:scale-95"
                >
                  <Check aria-hidden="true" className="size-4" strokeWidth={2.5} />
                  {copy.voice.save}
                </button>
                <button
                  type="button"
                  onClick={() => finish(false)}
                  className="h-11 flex-1 cursor-pointer rounded-full bg-ledge-card/14 transition-[scale] duration-300 ease-spring active:scale-95"
                >
                  {copy.voice.discard}
                </button>
              </div>
            </div>
          </div>
        </div>
        <Loose id="ledge-plus">
          <button
            type="button"
            aria-label={copy.plus}
            onPointerDown={begin}
            onClick={begin}
            onContextMenu={(event) => event.preventDefault()}
            className={cn(
              PLUS,
              'relative isolate cursor-pointer touch-manipulation transition-[scale] duration-500 ease-spring select-none active:scale-90 max-desk:size-[62px]',
              capture.step === 'listening' && 'hearing',
              !touched && 'inviting',
            )}
          >
            <Plus
              aria-hidden="true"
              className={cn(
                'size-8 transition-[rotate] duration-500 ease-spring max-desk:size-[26px]',
                capture.step !== 'idle' && 'rotate-45',
              )}
              strokeWidth={2.25}
            />
          </button>
        </Loose>
      </div>
    </div>
  );
}
