'use client';

import { useState } from 'react';
import { Brain, Check, Trophy, X } from 'lucide-react';
import type { Demos } from '@/content/demos';
import { cn } from '@/lib/cn';
import { fillTemplate } from '@/lib/template';
import { Loose } from './Loose';

type Copy = Demos['mockr'];

/** Not answered yet, the right one, the wrong one that was picked, or one of the others. */
type Mark = 'open' | 'right' | 'wrong' | 'left';

/**
 * One option of a question. Loose in the hero it already shows how a right answer looks; back in its
 * place it says nothing until it is picked. Without `onPick` it is only a picture.
 */
export function Answer({
  text,
  mark = 'open',
  correct,
  onPick,
}: {
  text: string;
  mark?: Mark;
  correct: string;
  onPick?: () => void;
}) {
  const right = mark === 'right';
  return (
    <button
      type="button"
      tabIndex={onPick ? undefined : -1}
      aria-pressed={right || mark === 'wrong'}
      // Not `disabled`: that would drop the keyboard's place.
      aria-disabled={mark !== 'open'}
      onClick={mark === 'open' ? onPick : undefined}
      className={cn(
        'flex h-[66px] w-full items-center gap-3 rounded-[14px] border-[1.5px] bg-mockr-card px-4 text-left text-[16px] leading-[1.15] font-semibold tracking-[-0.015em] text-mockr-ink transition-[background-color,border-color,opacity,scale] duration-300 ease-out-soft desk:h-[58px] loose:border-mockr-good loose:bg-mockr-good-bg loose:opacity-100 loose:transition-none',
        mark === 'open' &&
          'cursor-pointer border-mockr-line hover:border-mockr-ink active:scale-[0.98]',
        mark === 'left' && 'border-mockr-line opacity-55',
        right && 'border-mockr-good bg-mockr-good-bg',
        mark === 'wrong' && 'border-mockr-bad bg-mockr-bad-bg',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px] text-mockr-card loose:border-mockr-good loose:bg-mockr-good',
          right
            ? 'border-mockr-good bg-mockr-good'
            : mark === 'wrong'
              ? 'border-mockr-bad bg-mockr-bad'
              : 'border-mockr-line',
        )}
      >
        {mark === 'wrong' ? (
          <X className="stamp size-3.5" strokeWidth={3.5} />
        ) : (
          <Check
            className={cn('size-3.5 loose:block', right ? 'stamp' : 'hidden')}
            strokeWidth={3.5}
          />
        )}
      </span>
      <span>
        {text}
        <span
          className={cn(
            'text-[14.5px] font-semibold tracking-normal text-mockr-good loose:block',
            right ? 'turn block' : 'hidden',
          )}
        >
          {correct}
        </span>
      </span>
    </button>
  );
}

/** Mockr: three questions asked from the lines of a resume, graded one by one, and a score. */
export function MockrDemo({ copy }: { copy: Copy }) {
  const { questions, resume, results } = copy;
  const [at, setAt] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const done = at === questions.length;
  const index = Math.min(at, questions.length - 1);
  const now = questions[index]!;
  const picked = picks[index];
  const score = Math.round(
    (picks.filter((pick, i) => pick === questions[i]!.answer).length / questions.length) * 100,
  );
  const verdict = results.verdicts.find(({ from }) => score >= from) ?? results.verdicts.at(-1)!;

  const mark = (option: number): Mark => {
    if (picked === undefined) return 'open';
    if (option === now.answer) return 'right';
    return option === picked ? 'wrong' : 'left';
  };
  const option = (i: number) => (
    <Answer
      key={`${index}-${i}`}
      text={now.options[i]!}
      mark={mark(i)}
      correct={copy.correct}
      onPick={() => setPicks((list) => [...list, i])}
    />
  );
  return (
    <div
      role="group"
      aria-label={copy.label}
      className="mockr-sky stage flex min-h-[684px] flex-col px-3.5 pt-5 pb-3.5 text-mockr-ink [--focus:var(--mockr-ink)] desk:min-h-(--tall) desk:flex-row desk:items-start desk:p-5"
    >
      <div
        className="assemble mx-3 rounded-t-[10px] bg-mockr-card px-5 pt-4 pb-9 shadow-lift desk:mx-0 desk:mt-7 desk:w-[268px] desk:shrink-0 desk:-rotate-3 desk:rounded-[10px] desk:px-4 desk:pr-10 desk:pb-8"
        style={{ '--dy': '150px', '--dr': '5deg' } as React.CSSProperties}
      >
        <p className="flex items-baseline justify-between gap-x-4 text-[19px] font-bold tracking-[-0.03em] desk:flex-col">
          {resume.name}
          <span className="text-[15px] font-medium tracking-normal text-mockr-soft">
            {resume.title}
          </span>
        </p>
        <ul className="mt-2 -ml-1.5 flex flex-col gap-0.5 text-[15px] leading-[1.3] desk:mt-3 desk:gap-1.5 desk:text-[16px]">
          {resume.lines.map((line, i) => (
            <li key={line.project} className="relative w-fit px-1.5 py-[3px]">
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-0 origin-left rounded-[5px] bg-trackr-yellow/70 transition-transform duration-600 ease-out-soft',
                  !done && now.from === i ? 'scale-x-100' : 'scale-x-0',
                )}
              />
              <b className="relative font-semibold">{line.project}</b>{' '}
              <span className="relative text-mockr-soft">{line.text}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative -mt-5 flex grow flex-col rounded-[18px] bg-mockr-card shadow-lift desk:mt-0 desk:-ml-6 desk:min-w-0 desk:self-stretch">
        <div className="flex h-11 shrink-0 items-center gap-1.5 rounded-t-[18px] bg-mockr-bar px-4 desk:h-10">
          <i className="bg-hit size-3 rounded-full" />
          <i className="size-3 rounded-full bg-trackr-yellow" />
          <i className="size-3 rounded-full bg-trackr-green" />
          <span className="mx-auto flex items-center gap-2 pr-[48px] text-[16px] font-bold tracking-[-0.02em]">
            <span className="mockr-badge grid size-6 place-items-center rounded-full text-mockr-card">
              <Brain aria-hidden="true" className="size-3.5" />
            </span>
            Mockr
          </span>
        </div>
        {/* Kept in place under the score, so the part that lives here always has a home. */}
        <div inert={done} className={cn('flex grow flex-col p-4 desk:px-5', done && 'invisible')}>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-3.5 text-[15px] font-semibold">
            <p className="rounded-[8px] border-[1.5px] border-mockr-line px-2.5 py-1 tabular-nums">
              {fillTemplate(copy.count, {
                now: String(index + 1),
                total: String(questions.length),
              })}
            </p>
            <p className="rounded-[8px] bg-mockr-tint px-2.5 py-1 text-mockr-blue">{now.topic}</p>
            <span
              aria-hidden="true"
              className="h-1.5 basis-full overflow-hidden rounded-full bg-mockr-line desk:ml-1.5 desk:grow desk:basis-0"
            >
              <span
                className="block h-full origin-left rounded-full bg-mockr-ink transition-transform duration-600 ease-out-soft"
                style={{ transform: `scaleX(${(index + 1) / questions.length})` }}
              />
            </span>
          </div>
          <p
            key={index}
            className="turn mt-5 min-h-[2.4em] text-[21px] leading-[1.2] font-semibold tracking-[-0.03em] text-balance desk:mt-4 desk:text-[20px]"
          >
            {now.question}
          </p>
          <div className="mt-4 grid gap-2 desk:mt-3.5 desk:grid-cols-2">
            {option(0)}
            <Loose id="mockr-answer" className="w-full">
              {option(1)}
            </Loose>
            {option(2)}
            {option(3)}
          </div>
          <div className="mt-auto flex flex-col gap-3 pt-4 desk:min-h-[72px] desk:flex-row desk:items-center desk:justify-between desk:pt-3">
            <p
              aria-live="polite"
              className="min-h-[2.8em] text-[15px] leading-[1.4] desk:min-h-0 desk:leading-[1.3]"
            >
              {picked !== undefined ? (
                <span key={index} className="turn block">
                  <b className="font-bold">{picked === now.answer ? copy.right : copy.wrong}</b>{' '}
                  {now.feedback}
                </span>
              ) : null}
            </p>
            <button
              type="button"
              aria-disabled={picked === undefined}
              onClick={() => picked !== undefined && setAt((value) => value + 1)}
              className="h-11 shrink-0 cursor-pointer rounded-[11px] bg-mockr-ink px-4 text-[16px] font-semibold text-mockr-card transition-[opacity,scale] duration-300 active:scale-95 aria-disabled:cursor-default aria-disabled:opacity-25"
            >
              {index + 1 === questions.length ? copy.finish : copy.next}
            </button>
          </div>
        </div>

        {done ? (
          <div className="absolute inset-x-0 top-11 bottom-0 flex flex-col items-center justify-center p-6 text-center desk:top-10">
            <span className="mockr-badge stamp grid size-16 place-items-center rounded-full text-mockr-card">
              <Trophy aria-hidden="true" className="size-8" />
            </span>
            <p className="mt-4 text-[21px] font-bold tracking-[-0.03em]">{results.title}</p>
            <p aria-live="polite" className="turn mt-3">
              <span
                className={cn(
                  'block text-[88px] leading-[0.9] font-bold tracking-[-0.06em] tabular-nums desk:text-[72px]',
                  score >= 60 ? 'text-mockr-good' : 'text-mockr-bad',
                )}
              >
                {score}%
              </span>
              <span className="mt-1 block text-[16px] text-mockr-soft">{results.score}</span>
              <span className="mt-4 block text-[17px] font-semibold">{verdict.text}</span>
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => {
                setAt(0);
                setPicks([]);
              }}
              className="mt-6 h-11 cursor-pointer rounded-[11px] bg-mockr-ink px-5 text-[16px] font-semibold text-mockr-card transition-[scale] duration-300 active:scale-95"
            >
              {results.again}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
