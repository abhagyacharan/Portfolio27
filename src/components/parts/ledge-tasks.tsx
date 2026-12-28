'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CalendarDays, Check, Folder, Plus } from 'lucide-react';
import type { Demos } from '@/content/demos';
import { cn } from '@/lib/cn';
import { nextExample, readTask, type Task, type Todo } from '@/lib/demos';
import { fillTemplate } from '@/lib/template';
import { Loose } from './Loose';

/** Where a task is typed; empty, it adds the example it shows. Without `onAdd` it is only a picture. */
export function TaskBox({
  copy,
  example = copy.examples[0],
  onAdd,
}: {
  copy: Demos['ledge']['tasks'];
  /** Empty when all of them are on the list. */
  example?: string;
  onAdd?: (task: Task) => void;
}) {
  const [typed, setTyped] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const task = typed.trim() || example;
    if (task) onAdd?.(readTask(task));
    else input.current?.focus();
    setTyped('');
  };
  return (
    <form
      onSubmit={submit}
      className="flex h-12 items-center rounded-full bg-ledge-well pr-0.5 pl-4 has-[input:focus-visible]:outline-[2.5px] has-[input:focus-visible]:outline-ledge-ink loose:bg-ledge-card loose:shadow-[0_1px_3px_rgb(16_24_16/0.18)]"
    >
      <input
        ref={input}
        type="text"
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        placeholder={example || copy.add}
        aria-label={`${copy.add}. ${copy.hint}`}
        autoComplete="off"
        enterKeyHint="done"
        maxLength={80}
        className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-ellipsis outline-none placeholder:text-ledge-soft loose:placeholder:text-ledge-ink"
      />
      <button
        type="submit"
        aria-label={copy.add}
        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-ledge-ink text-ledge-card transition-[scale] duration-400 ease-spring active:scale-85"
      >
        <Plus aria-hidden="true" className="size-5" strokeWidth={2.25} />
      </button>
    </form>
  );
}

/**
 * Ledge's tasks: tick them off, or type one in and it finds the day, the time and the list. A phone
 * shows the first three.
 */
export function Tasks({
  copy,
  tasks,
  onTick,
  onAdd,
  className,
}: {
  copy: Demos['ledge']['tasks'];
  tasks: Todo[];
  onTick: (id: number) => void;
  onAdd: (task: Task) => void;
  className: string;
}) {
  const list = useRef<HTMLUListElement>(null);
  const newest = tasks[0]?.id;
  // A new one goes on top: make sure that is what is seen.
  useEffect(() => {
    list.current?.scrollTo({ top: 0 });
  }, [newest]);
  return (
    <div className={cn('flex flex-col', className)}>
      <div className="flex items-baseline justify-between">
        <p className="text-[18px] font-semibold tracking-[-0.02em]">{copy.title}</p>
        <p aria-live="polite" className="text-[14px] text-ledge-soft tabular-nums">
          {fillTemplate(copy.left, {
            count: String(tasks.filter(({ done }) => !done).length),
            total: String(tasks.length),
          })}
        </p>
      </div>
      <Loose id="ledge-task" wide className="mt-3 shrink-0 desk:mt-3.5">
        <TaskBox copy={copy} example={nextExample(copy.examples, tasks) ?? ''} onAdd={onAdd} />
      </Loose>
      {/* On a wide screen the card keeps its height and a long list scrolls in it. */}
      <div className="relative mt-2 desk:min-h-[164px] desk:grow">
        <ul
          ref={list}
          className="[scrollbar-width:none] desk:absolute desk:-inset-x-2 desk:inset-y-0 desk:overflow-y-auto desk:px-2 [&::-webkit-scrollbar]:hidden"
        >
          {tasks.map((task) => (
            <li key={task.id} className={cn('max-desk:nth-[n+4]:hidden', task.id < 0 && 'tick')}>
              <button
                type="button"
                aria-pressed={task.done}
                onClick={() => onTick(task.id)}
                className="group flex min-h-[50px] w-full cursor-pointer items-center gap-3 py-1.5 text-left desk:min-h-[54px]"
              >
                <span
                  className={cn(
                    'grid size-6 shrink-0 place-items-center rounded-full transition-[background-color,scale] duration-300 ease-spring group-active:scale-85',
                    task.done
                      ? 'bg-ledge-orange text-ledge-card'
                      : 'shadow-[inset_0_0_0_1.75px_var(--ledge-soft)]',
                  )}
                >
                  <Check
                    aria-hidden="true"
                    strokeWidth={3}
                    className={cn(
                      'size-3.5 transition-[scale] duration-400 ease-spring',
                      !task.done && 'scale-0',
                    )}
                  />
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      'block text-[16px] leading-tight font-medium wrap-anywhere transition-colors duration-300',
                      task.done && 'text-ledge-soft line-through',
                    )}
                  >
                    {task.title}
                  </span>
                  {task.when || task.list ? (
                    <span className="mt-1 flex items-center gap-3 text-[14px] leading-none text-ledge-soft [&_svg]:size-3.5 [&>span]:flex [&>span]:items-center [&>span]:gap-1">
                      {task.when ? (
                        <span>
                          <CalendarDays aria-hidden="true" />
                          {task.when}
                        </span>
                      ) : null}
                      {task.list ? (
                        <span>
                          <Folder aria-hidden="true" />
                          {task.list}
                        </span>
                      ) : null}
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
