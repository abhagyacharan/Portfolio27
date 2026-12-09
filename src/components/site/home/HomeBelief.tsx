'use client';

import { Fragment, useLayoutEffect, useRef } from 'react';
import { PenUnderline } from '../PenUnderline';

/**
 * What I believe: the paragraph set large on the paper with nothing around it. Regular weight and
 * open leading, so a long paragraph at this size stays easy to read. Words wrapped in `*stars*` in
 * the content get a hand-drawn blue underline, drawn once the paragraph is on screen.
 */
export function HomeBelief({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  // Hold the pen strokes (`data-pen-wait` pauses them) until the paragraph scrolls into view.
  // Without JavaScript they are simply drawn.
  useLayoutEffect(() => {
    const para = ref.current;
    if (!para) return;
    const box = para.getBoundingClientRect();
    if (box.top < window.innerHeight * 0.85 && box.bottom > 0) return;
    para.setAttribute('data-pen-wait', '');
    const view = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          para.removeAttribute('data-pen-wait');
          view.disconnect();
        }
      },
      { rootMargin: '0px 0px -25% 0px' },
    );
    view.observe(para);
    return () => view.disconnect();
  }, []);

  // Odd pieces are the starred words.
  const pieces = text.split(/\*([^*]+)\*/);
  return (
    <p
      ref={ref}
      className="max-w-[36ch] text-[clamp(22px,2.5vw,34px)] leading-[1.32] font-normal tracking-[-0.018em] text-pretty text-ink"
    >
      {pieces.map((piece, i) =>
        i % 2 === 1 ? (
          <PenUnderline key={i} variant={(i - 1) / 2}>
            {piece}
          </PenUnderline>
        ) : (
          <Fragment key={i}>{piece}</Fragment>
        ),
      )}
    </p>
  );
}
