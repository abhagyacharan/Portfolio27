'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import type { Demos } from '@/content/demos';
import { cn } from '@/lib/cn';
import { fillTemplate } from '@/lib/template';
import { Loose } from './Loose';

type Copy = Demos['calorease'];
type Dish = Copy['dishes'][number];

/** A dish in the viewfinder. Loose in the hero it wears its name; at home the name is set beside it. */
export function DishPhoto({ copy, dish }: { copy: Copy; dish: Dish }) {
  return (
    <span className="relative block size-(--size) [--size:148px] desk:[--size:var(--photo,180px)]">
      <Image
        src={dish.photo}
        alt=""
        width={320}
        height={320}
        draggable={false}
        className="size-full max-w-none rounded-[calc(var(--size)*0.13)] object-cover"
      />
      <svg
        viewBox="0 0 200 200"
        aria-hidden="true"
        className="absolute inset-0 size-full text-ledge-card"
      >
        <path
          d="M20 48V30a10 10 0 0 1 10-10h18M152 20h18a10 10 0 0 1 10 10v18M180 152v18a10 10 0 0 1-10 10h-18M48 180H30a10 10 0 0 1-10-10v-18"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute bottom-[17%] left-1/2 -translate-x-1/2 rounded-full bg-ledge-card px-[0.7em] py-[0.22em] text-[calc(var(--size)*0.1)] leading-[1.5] font-bold tracking-[-0.02em] whitespace-nowrap text-calorease-violet opacity-0 transition-opacity duration-300 loose:opacity-100 loose:transition-none">
        {fillTemplate(copy.tag, { dish: dish.name, calories: String(dish.calories) })}
      </span>
    </span>
  );
}

/** How long it looks at a photo; `rule-in` in globals.css lands just before it. */
const LOOK_MS = 1050;
const ROUND = 2 * Math.PI * 34;

/** Minutes, as much of an hour as they take. */
function Minutes({ way, minutes, unit }: { way: string; minutes: number; unit: string }) {
  return (
    <li className="flex flex-col items-center gap-2 text-[15px] font-semibold desk:flex-row desk:text-[16px]">
      <span className="relative block size-[68px]">
        <svg viewBox="0 0 80 80" aria-hidden="true" className="size-full -rotate-90">
          <circle
            cx="40"
            cy="40"
            r="34"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="7"
          />
          <circle
            cx="40"
            cy="40"
            r="34"
            fill="none"
            stroke="currentColor"
            strokeWidth="7"
            strokeLinecap="round"
            className="dial-arc"
            strokeDasharray={ROUND}
            strokeDashoffset={ROUND * (1 - minutes / 60)}
          />
        </svg>
        <span className="absolute inset-0 grid place-content-center text-center text-[22px] leading-none font-bold tracking-[-0.04em] tabular-nums">
          {minutes}
          <span className="block text-[13px] font-semibold tracking-normal desk:text-[14px]">
            {unit}
          </span>
        </span>
      </span>
      {way}
    </li>
  );
}

/**
 * CalorEase, start to finish: a photo, the twenty dishes the model knows ruled out until one is left,
 * then what is in it and how long it takes to burn. Every number is from the project's own demo. A phone
 * has the answer beside the photo, without the twenty names.
 */
export function CaloreaseDemo({ copy }: { copy: Copy }) {
  const [chosen, setChosen] = useState(0);
  /** How many photos it has been given: each one is looked at afresh. */
  const [looks, setLooks] = useState(0);
  /** The one the numbers are for: they follow once the names have been ruled out. */
  const [known, setKnown] = useState(0);
  const dish = copy.dishes[chosen]!;
  const result = copy.dishes[known]!;
  const looking = known !== chosen;

  useEffect(() => {
    if (!looking) return;
    const timer = window.setTimeout(() => setKnown(chosen), LOOK_MS);
    return () => window.clearTimeout(timer);
  }, [looking, chosen]);

  return (
    <div
      role="group"
      aria-label={copy.label}
      className="calorease-glow stage grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-5 p-4 text-ledge-card [--focus:var(--ledge-card)] desk:flex desk:min-h-(--tall) desk:flex-col desk:justify-between desk:gap-3 desk:p-6"
    >
      <div className="max-desk:contents desk:flex desk:gap-5">
        <Loose id="calorease-dish" className="shrink-0 [--photo:150px]">
          <DishPhoto copy={copy} dish={dish} />
          {looks > 0 ? (
            <span
              key={looks}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[20px]"
            >
              <span className="scan" />
            </span>
          ) : null}
        </Loose>
        <div className="min-w-0 max-desk:hidden">
          <p className="text-[17px] font-semibold tracking-[-0.02em]">{copy.knows}</p>
          <ul
            key={looks}
            className="mt-1 -ml-1.5 flex flex-wrap text-[16px] leading-[1.3] font-medium"
          >
            {copy.known.map((name, index) => (
              <li
                key={name}
                className={cn(
                  'rounded-[7px] px-1.5 py-0.5',
                  name === dish.name
                    ? 'rule-in bg-ledge-card font-bold text-calorease-violet'
                    : 'rule-out',
                )}
                // Not in the order they are written in.
                style={
                  name === dish.name
                    ? undefined
                    : { animationDelay: `${((index * 7) % 20) * 42}ms` }
                }
              >
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div
        key={result.name}
        aria-live="polite"
        className={cn(
          'turn self-center transition-opacity duration-300 desk:self-auto',
          looking && 'opacity-25',
        )}
      >
        <div className="flex flex-col justify-between gap-x-6 gap-y-2 desk:flex-row desk:items-end desk:whitespace-nowrap">
          <p className="text-[clamp(24px,7.4vw,46px)] leading-[0.95] font-semibold tracking-[-0.05em] desk:text-[50px]">
            {result.name}
          </p>
          <p className="flex gap-x-2 text-[15px] max-sm:flex-col sm:items-baseline desk:text-[16px]">
            <b className="text-[46px] leading-[0.95] font-semibold tracking-[-0.05em] tabular-nums desk:text-[50px]">
              {result.calories}
            </b>{' '}
            {copy.calories}
          </p>
        </div>
        <dl className="mt-2 flex flex-wrap gap-x-5 text-[16px] max-desk:hidden">
          {copy.macros.map((name, index) => (
            <div key={name} className="flex gap-1.5">
              <dt>{name}</dt>
              <dd className="font-bold tabular-nums">
                {fillTemplate(copy.grams, { amount: String(result.macros[index]) })}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div
        className={cn(
          'col-span-2 flex flex-col gap-3 transition-opacity duration-300 desk:flex-row desk:items-center desk:justify-between desk:gap-5',
          looking && 'opacity-25',
        )}
      >
        <p className="text-[16px] desk:max-w-[9.5em] desk:leading-[1.25] desk:font-medium">
          {fillTemplate(copy.burn, { calories: String(result.calories) })}
        </p>
        <ul className="flex justify-between gap-2 desk:gap-4">
          {copy.ways.map((way, index) => (
            <Minutes key={way} way={way} minutes={result.burn[index]!} unit={copy.minutes} />
          ))}
        </ul>
      </div>

      <div role="group" aria-label={copy.photos} className="col-span-2 flex gap-2 desk:gap-2.5">
        {copy.dishes.map((option, index) => (
          <button
            key={option.name}
            type="button"
            aria-pressed={index === chosen}
            onClick={() => {
              setChosen(index);
              setLooks((value) => value + 1);
            }}
            className={cn(
              'relative aspect-square max-w-20 min-w-0 flex-1 cursor-pointer overflow-hidden rounded-[12px] transition-[scale,box-shadow] duration-500 ease-spring hover:scale-105 active:scale-95 desk:size-[52px] desk:flex-none desk:rounded-[13px]',
              index === chosen && 'shadow-[0_0_0_3px_var(--ledge-card)]',
            )}
          >
            <Image src={option.photo} alt="" fill sizes="100px" className="object-cover" />
            <span className="sr-only">{option.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
