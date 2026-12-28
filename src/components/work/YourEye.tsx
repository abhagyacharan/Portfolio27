'use client';

import { useRef, useState } from 'react';
import type { Demos } from '@/content/demos';
import { judge, LOOKS_RIGHT, TRIANGLE, type Judged, type Point } from '@/lib/details';
import { fillTemplate } from '@/lib/template';
import { cn } from '@/lib/cn';
import { Below } from './Details';

const SIZE = 220;
/** How far from the middle it can go: it stays in the circle. */
const REACH = 46;
/** Where it is each time, never near the middle. */
const STARTS: Point[] = [
  [-26, 22],
  [36, -20],
  [-32, -16],
];
const { width: W, height: H } = TRIANGLE;
const KEYS: Record<string, Point> = {
  ArrowLeft: [-2, 0],
  ArrowRight: [2, 0],
  ArrowUp: [0, -2],
  ArrowDown: [0, 2],
};

/**
 * A triangle to put in the middle of a circle by eye. Then it shows how close that was, and why the place
 * that looks right is not the one a ruler gives.
 */
export function YourEye({ copy }: { copy: Demos['belief']['eye'] }) {
  const [round, setRound] = useState(0);
  const [at, setAt] = useState<Point>(STARTS[0]!);
  const [judged, setJudged] = useState<Judged | null>(null);
  const circle = useRef<SVGSVGElement>(null);
  const grip = useRef<Point | null>(null);

  const put = ([x, y]: Point) => {
    const fit = Math.min(1, REACH / (Math.hypot(x, y) || 1));
    setAt([x * fit, y * fit]);
  };
  const pointer = (event: React.PointerEvent): Point => {
    const box = circle.current!.getBoundingClientRect();
    return [(event.clientX * SIZE) / box.width, (event.clientY * SIZE) / box.height];
  };
  const answer = () => {
    if (judged) {
      const next = round + 1;
      setRound(next);
      setAt(STARTS[next % STARTS.length]!);
      return setJudged(null);
    }
    const result = judge(at);
    setJudged({ ...result, off: (result.off * circle.current!.clientWidth) / SIZE });
    setAt(LOOKS_RIGHT);
  };

  return (
    <>
      <div className="flex h-[11.2em] items-center gap-[1.3em]">
        <svg
          ref={circle}
          viewBox={`${-SIZE / 2} ${-SIZE / 2} ${SIZE} ${SIZE}`}
          // The whole circle takes the drag: easier for a finger, and the page then never takes it over
          // (a browser does not look for `touch-action` on a shape inside an SVG).
          className={cn(
            'h-full shrink-0 rounded-full',
            !judged && 'cursor-grab touch-none active:cursor-grabbing',
          )}
          onPointerDown={(event) => {
            if (judged) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            const [x, y] = pointer(event);
            grip.current = [at[0] - x, at[1] - y];
          }}
          onPointerMove={(event) => {
            if (!grip.current) return;
            const [x, y] = pointer(event);
            put([x + grip.current[0], y + grip.current[1]]);
          }}
          onPointerUp={() => (grip.current = null)}
          onPointerCancel={() => (grip.current = null)}
        >
          <circle r={SIZE / 2} className="fill-on-field" />
          <g
            fill="none"
            strokeWidth={2.5}
            className={cn('transition-opacity duration-500', !judged && 'opacity-0')}
          >
            <rect
              x={-W / 2}
              y={-H / 2}
              width={W}
              height={H}
              strokeDasharray="6 6"
              className="stroke-mockr-soft"
            />
            <circle r={(W * 2) / 3} className="stroke-orange" />
          </g>
          <path
            role="button"
            aria-label={copy.triangle}
            aria-disabled={judged !== null}
            tabIndex={0}
            d={`M${-W / 2} ${-H / 2}V${H / 2}L${W / 2} 0Z`}
            strokeWidth={4}
            strokeLinejoin="round"
            className={cn(
              'fill-mockr-ink stroke-mockr-ink outline-none focus-visible:stroke-orange',
              judged ? 'transition-transform delay-300 duration-700 ease-spring' : '',
            )}
            style={{ transform: `translate(${at[0]}px, ${at[1]}px)` }}
            onKeyDown={(event) => {
              const step = KEYS[event.key];
              if (!step || judged) return;
              event.preventDefault();
              put([at[0] + step[0], at[1] + step[1]]);
            }}
          />
        </svg>
        <p
          aria-live="polite"
          className="text-[1.75em] leading-[1.08] font-semibold tracking-[-0.035em] text-balance"
        >
          <span key={judged ? 'told' : 'ask'} className="turn block">
            {!judged
              ? copy.ask
              : judged.verdict === 'eye'
                ? copy.right
                : fillTemplate(copy.off, { px: String(Math.max(1, Math.round(judged.off))) })}
          </span>
        </p>
      </div>
      <Below say={judged ? copy[`${judged.verdict}Why`] : copy.hint}>
        <button
          type="button"
          onClick={answer}
          className="h-[2.6em] cursor-pointer rounded-[0.8em] bg-on-field px-[1.1em] font-semibold whitespace-nowrap text-mockr-ink transition-[scale] duration-350 ease-spring active:scale-95"
        >
          {judged ? copy.again : copy.done}
        </button>
      </Below>
    </>
  );
}
