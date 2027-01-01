'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

type HelloLineProps = {
  /** The line ("Say hello."). */
  line: string;
  /** "Hello" in other languages, shown one after another before the line. */
  greetings: { text: string; lang: string }[];
  /** The email link; without one the line is plain text. */
  href: string | null;
  className?: string;
};

/** How long each greeting stays (ms). */
const STEP_MS = 340;
/** The tight spacing of the line is for these letters only: in other scripts it runs them into each other. */
const LATIN = /\p{Script=Latin}/u;

/**
 * The last line of every page. The first time it comes into view, "hello" passes
 * through other languages and lands on the line itself. The line is always in the layout (only hidden
 * while the greetings play), so nothing moves. Reduced motion: just the line. Screen readers get the
 * line, never the greetings. On a phone each word has a line of its own, so they can be twice as large.
 */
export function HelloLine({ line, greetings, href, className }: HelloLineProps) {
  const ref = useRef<HTMLElement | null>(null);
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
      { threshold: 0.7 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [greetings.length]);

  const greeting = step === null ? undefined : greetings[step];
  const inner = (
    <>
      <span
        className={cn('transition-opacity duration-300', greeting ? 'opacity-0' : 'opacity-100')}
      >
        {line.split(' ').map((word) => (
          <span key={word}>
            <span className="max-sm:block">{word}</span>{' '}
          </span>
        ))}
      </span>
      {greeting ? (
        <span
          key={step}
          aria-hidden="true"
          lang={greeting.lang}
          className={cn(
            'turn pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 text-[0.82em] leading-[1.3] whitespace-nowrap max-sm:text-[0.4em]',
            !LATIN.test(greeting.text) && 'tracking-normal',
          )}
        >
          {greeting.text}
        </span>
      ) : null}
    </>
  );
  const classes = cn('relative block w-fit no-underline', className);
  const setRef = (node: HTMLElement | null) => {
    ref.current = node;
  };
  return href ? (
    <a ref={setRef} href={href} aria-label={line} className={classes}>
      {inner}
    </a>
  ) : (
    <p ref={setRef} className={classes}>
      {inner}
    </p>
  );
}
