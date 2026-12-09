'use client';

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

type Gsap = typeof import('gsap').default;

/** GSAP is fetched on the first pointer visit to the list, so it is not in the page's first load. */
let gsapPromise: Promise<Gsap> | null = null;
function loadGsap(): Promise<Gsap> {
  gsapPromise ??= import('gsap').then((mod) => mod.default);
  return gsapPromise;
}

const BOX_W = 320;
const BOX_H = 200;
/** Off for touch, narrow screens (no room beside the text) and reduced motion. */
const DISABLED_QUERY =
  '(hover: none), (pointer: coarse), (max-width: 767px), (prefers-reduced-motion: reduce)';
const HIDDEN_SCALE = 0.7;

type Controller = {
  move(clientX: number, clientY: number, row: number): void;
  leave(): void;
  destroy(): void;
};

/**
 * The preview box follows the pointer through gsap.quickTo (0.5 s power3.out), scales and fades in
 * over 0.4 s and out over 0.3 s, and the cover strip slides one image per row. Everything lives in
 * one gsap context, so destroy() reverts every tween.
 */
function createController(
  gsap: Gsap,
  box: HTMLElement,
  strip: HTMLElement,
  count: number,
): Controller {
  let shown = false;
  let row = -1;
  let moveX: (value: number) => void = () => {};
  let moveY: (value: number) => void = () => {};

  // Only the setup lives in the context. The per-hover tweens below overwrite one another
  // (`overwrite: 'auto'`) and are killed in destroy(), so nothing accumulates.
  const ctx = gsap.context(() => {
    gsap.set(box, { xPercent: -50, yPercent: -50, x: 0, y: 0, scale: HIDDEN_SCALE, opacity: 0 });
    gsap.set(strip, { yPercent: 0 });
    moveX = gsap.quickTo(box, 'x', { duration: 0.5, ease: 'power3.out' });
    moveY = gsap.quickTo(box, 'y', { duration: 0.5, ease: 'power3.out' });
  }, box);

  return {
    move(clientX, clientY, index) {
      if (index >= 0 && index !== row) {
        if (!shown) {
          // Appear at the pointer, no fly-in from the corner.
          gsap.set(box, { x: clientX, y: clientY });
          gsap.set(strip, { yPercent: (-100 / count) * index });
          gsap.to(box, {
            scale: 1,
            opacity: 1,
            duration: 0.4,
            ease: 'power3.out',
            overwrite: 'auto',
          });
        } else {
          gsap.to(strip, {
            yPercent: (-100 / count) * index,
            duration: 0.5,
            ease: 'power3.inOut',
            overwrite: 'auto',
          });
        }
        shown = true;
        row = index;
      }
      if (!shown) return;
      moveX(clientX);
      moveY(clientY);
    },
    leave() {
      if (!shown) return;
      shown = false;
      row = -1;
      gsap.to(box, {
        scale: HIDDEN_SCALE,
        opacity: 0,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    },
    destroy() {
      gsap.killTweensOf([box, strip]);
      ctx.revert();
    },
  };
}

type HoverPreviewProps = {
  /** One cover per row, in row order. Rows mark themselves with `data-preview-row={index}`. */
  covers: string[];
  children: ReactNode;
};

/**
 * Wraps a list whose rows carry `data-preview-row`: while the pointer is over a row, a small box
 * with that row's cover follows the cursor (desktop with a mouse and motion only; decoration, so
 * it is hidden from assistive tech, never takes pointer events, and keyboard focus never shows it).
 */
export function HoverPreview({ covers, children }: HoverPreviewProps) {
  const [enabled, setEnabled] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const controller = useRef<Controller | null>(null);
  const ensure = useRef<(() => void) | null>(null);
  // The latest pointer over the list, replayed once GSAP has loaded so the first hover still shows.
  const last = useRef<{ x: number; y: number; row: number } | null>(null);

  useEffect(() => {
    const query = window.matchMedia(DISABLED_QUERY);
    const update = () => setEnabled(!query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const count = covers.length;
    // Called on pointerenter: loads GSAP once, then builds the controller.
    ensure.current = () => {
      if (controller.current) return;
      void loadGsap().then((gsap) => {
        const box = boxRef.current;
        const strip = stripRef.current;
        if (!active || controller.current || !box || !strip) return;
        controller.current = createController(gsap, box, strip, count);
        const pointer = last.current;
        if (pointer) controller.current.move(pointer.x, pointer.y, pointer.row);
      });
    };
    // Fetch GSAP soon after load, so it is usually ready before the first hover.
    const idle = window.setTimeout(() => void loadGsap(), 1200);
    // A wheel scroll moves the rows under a still pointer without a pointer event: hide the box
    // until the pointer moves again, so it never sits over the next section.
    const onScroll = () => {
      last.current = null;
      controller.current?.leave();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      active = false;
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(idle);
      ensure.current = null;
      controller.current?.destroy();
      controller.current = null;
    };
  }, [enabled, covers.length]);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const target = event.target;
    const rowElement = target instanceof Element ? target.closest('[data-preview-row]') : null;
    const index = rowElement ? Number(rowElement.getAttribute('data-preview-row')) : -1;
    last.current = { x: event.clientX, y: event.clientY, row: index };
    controller.current?.move(event.clientX, event.clientY, index);
  };

  return (
    <div
      onPointerEnter={() => ensure.current?.()}
      onPointerMove={onMove}
      onPointerLeave={() => {
        last.current = null;
        controller.current?.leave();
      }}
    >
      {children}
      {/* In the body, not in the list: a scroll-reveal ancestor animates transform, which would
          make a fixed box position against that ancestor and land off the cursor. */}
      {enabled
        ? createPortal(
            <div
              ref={boxRef}
              aria-hidden="true"
              className="pointer-events-none fixed top-0 left-0 z-50 overflow-hidden border border-line-strong bg-surface-alt will-change-transform"
              style={{ width: BOX_W, height: BOX_H, opacity: 0 }}
            >
              <div ref={stripRef} className="will-change-transform">
                {covers.map((src, index) => (
                  // eslint-disable-next-line @next/next/no-img-element -- fixed-size decoration; covers are small local SVGs/images that next/image would not improve
                  <img
                    key={index}
                    src={src}
                    alt=""
                    width={BOX_W}
                    height={BOX_H}
                    loading="eager"
                    decoding="async"
                    className="block object-cover"
                    style={{ width: BOX_W, height: BOX_H }}
                  />
                ))}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
