'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

/**
 * A page title that fills with ink from left to right on load (`fill-title` in globals.css), with
 * an orange underline under its accent word (the `<em>`) that fills in step with it. Both read
 * one animated number, `--fill-p` (1 → 0), so the underline's edge is always the text's edge.
 * This component only measures: the title's width and the accent word's box, as CSS variables.
 * Without JavaScript the underline stays hidden (zero width) and the title still fills.
 */
export function FillTitle({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const title = ref.current;
    const accent = title?.querySelector('em');
    if (!title || !accent) return;
    const measure = () => {
      const box = title.getBoundingClientRect();
      // The accent's last line box: an accent that wraps is underlined on its last line.
      const rects = accent.getClientRects();
      const last = rects[rects.length - 1];
      if (!last) return;
      title.style.setProperty('--fill-w', `${box.width}px`);
      title.style.setProperty('--ul-l', `${last.left - box.left}px`);
      title.style.setProperty('--ul-w', `${last.width}px`);
      title.style.setProperty('--ul-t', `${last.bottom - box.top}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(title);
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  return (
    <h1 ref={ref} className={className}>
      {children}
      <span aria-hidden="true" className="fill-underline" />
    </h1>
  );
}
