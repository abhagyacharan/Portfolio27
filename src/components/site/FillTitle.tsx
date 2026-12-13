'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

type FillTitleProps = {
  className?: string;
  /** `h1` for a page title (default), `h2` for a section title further down a page. */
  as?: 'h1' | 'h2';
  id?: string;
  /** Wait to fill until the title scrolls into view (section titles below the first screen). */
  onView?: boolean;
  children: ReactNode;
};

/**
 * A title that fills with ink from left to right (`fill-title` in globals.css), with an orange
 * underline under its accent word (the `<em>`) that fills in step with it. Both read one animated
 * number, `--fill-p` (1 → 0), so the underline's edge is always the text's edge. This component
 * measures the title's width and the accent word's box as CSS variables, and with `onView` holds
 * the sweep (`data-fill-wait` pauses it) until the title is on screen. Without JavaScript the
 * underline stays hidden (zero width) and the title fills on load.
 */
export function FillTitle({
  className,
  as: Tag = 'h1',
  id,
  onView = false,
  children,
}: FillTitleProps) {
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
    const resize = new ResizeObserver(measure);
    resize.observe(title);
    void document.fonts?.ready.then(measure);

    let view: IntersectionObserver | null = null;
    if (onView) {
      const box = title.getBoundingClientRect();
      // Already on screen (a reload further down the page): fill now, as a page title does.
      if (box.top > window.innerHeight * 0.85 || box.bottom < 0) {
        title.setAttribute('data-fill-wait', '');
        view = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              title.removeAttribute('data-fill-wait');
              view?.disconnect();
            }
          },
          { rootMargin: '0px 0px -15% 0px' },
        );
        view.observe(title);
      }
    }
    return () => {
      resize.disconnect();
      view?.disconnect();
      title.removeAttribute('data-fill-wait');
    };
  }, [onView]);

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
      <span aria-hidden="true" className="fill-underline" />
    </Tag>
  );
}
