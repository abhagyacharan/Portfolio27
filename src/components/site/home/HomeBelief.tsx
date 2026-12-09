'use client';

import { Fragment, useLayoutEffect, useRef } from 'react';
import { PenUnderline } from '../PenUnderline';

/**
 * What I believe: the paragraph set large on the paper with nothing around it. Regular weight and
 * open leading, so a long paragraph at this size stays easy to read. In the content, `*word*` gets a
 * hand-drawn blue underline and `_word_` an orange one, drawn once the paragraph is on screen.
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

  // Split out the marked words, keeping them: `*blue*` and `_orange_`.
  const pieces = text.split(/(\*[^*]+\*|_[^_]+_)/);
  let mark = 0;
  return (
    <p
      ref={ref}
      className="max-w-[36ch] text-[clamp(22px,2.5vw,34px)] leading-[1.32] font-normal tracking-[-0.018em] text-pretty text-ink"
    >
      {pieces.map((piece, i) => {
        const marked = /^([*_])(.+)\1$/.exec(piece);
        if (!marked) return <Fragment key={i}>{piece}</Fragment>;
        return (
          <PenUnderline key={i} variant={mark++} tone={marked[1] === '_' ? 'orange' : 'blue'}>
            {marked[2]}
          </PenUnderline>
        );
      })}
    </p>
  );
}
