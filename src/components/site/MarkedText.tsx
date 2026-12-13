'use client';

import { Fragment, useLayoutEffect, useRef } from 'react';
import { splitMarks } from '@/lib/marks';
import { PenUnderline } from './PenUnderline';

/**
 * Text with its marked words underlined by hand: `*word*` blue, `_word_` orange (see
 * `src/lib/marks.ts`). The strokes are drawn once the text is on screen: below the fold they wait
 * (`data-pen-wait` pauses them) until it scrolls into view, and without JavaScript they are simply
 * drawn. `first` is the number of marks drawn earlier on the page, so a run of paragraphs draws one
 * mark after another.
 */
export function MarkedText({ text, first = 0 }: { text: string; first?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight * 0.85 && box.bottom > 0) return;
    el.setAttribute('data-pen-wait', '');
    const view = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.removeAttribute('data-pen-wait');
          view.disconnect();
        }
      },
      { rootMargin: '0px 0px -25% 0px' },
    );
    view.observe(el);
    return () => view.disconnect();
  }, []);

  let mark = first;
  return (
    <span ref={ref}>
      {splitMarks(text).map((piece, i) =>
        piece.tone ? (
          <PenUnderline key={i} variant={mark++} tone={piece.tone}>
            {piece.text}
          </PenUnderline>
        ) : (
          <Fragment key={i}>{piece.text}</Fragment>
        ),
      )}
    </span>
  );
}
