'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';

type Greeting = { text: string; lang: string };

type HelloLineProps = {
  /** The line ("Say hello."), one row per word. */
  line: string;
  /** "Hello" in other languages, shown one after another before the line. */
  greetings: Greeting[];
  /** The email link; without one the line is plain text. */
  href: string | null;
  className?: string;
  style?: CSSProperties;
};

/** How long each greeting stays (ms); the fade takes most of it. */
const STEP_MS = 620;

/**
 * The footer's big line. The first time it scrolls into view, "hello" passes through other
 * languages (each fading up and away in turn, like a first boot) and lands on the line itself.
 * The line is always in the layout (only hidden while the greetings play), so nothing moves.
 * Reduced motion, or no greetings: just the line. Screen readers get the line, never the greetings.
 */
export function HelloLine({ line, greetings, href, className, style }: HelloLineProps) {
  const ref = useRef<HTMLElement>(null);
  // null: the line; a number: that greeting is showing.
  const [step, setStep] = useState<number | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || greetings.length === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        let index = 0;
        setStep(0);
        timer = window.setInterval(() => {
          index += 1;
          if (index >= greetings.length) {
            window.clearInterval(timer);
            setStep(null);
          } else {
            setStep(index);
          }
        }, STEP_MS);
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [greetings.length]);

  const playing = step !== null;
  const greeting = playing ? greetings[step] : undefined;
  // One row per word, each its own letter row (the per-letter hover works within a row).
  const words = line.split(' ').map((word, row) => (
    <span key={row} className="wordmark">
      {Array.from(word).map((letter, index) => (
        <span key={index}>{letter}</span>
      ))}
    </span>
  ));
  const inner = (
    <>
      <span
        className={cn(
          'flex flex-col transition-opacity duration-500 ease-out',
          playing ? 'opacity-0' : 'opacity-100',
        )}
      >
        {words}
      </span>
      {greeting ? (
        <span
          key={step}
          aria-hidden="true"
          lang={greeting.lang}
          className="hello-step pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-[0.62em] leading-none font-normal whitespace-nowrap"
        >
          {greeting.text}
        </span>
      ) : null}
    </>
  );
  const classes = cn('relative block', className);
  if (href) {
    return (
      <a
        ref={(node) => {
          ref.current = node;
        }}
        href={href}
        aria-label={line}
        className={classes}
        style={style}
      >
        {inner}
      </a>
    );
  }
  return (
    <p
      ref={(node) => {
        ref.current = node;
      }}
      aria-label={line}
      className={classes}
      style={style}
    >
      {inner}
    </p>
  );
}
