'use client';

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { previewEntry } from '@/lib/motion/preview';
import { createTween, power2Out, power3Out, retarget, snap, step } from '@/lib/motion/tween';

const BOX_W = 320;
const BOX_H = 200;
/** Off for touch and narrow screens: nothing to hover with, or no room beside the text. */
const DISABLED_QUERY = '(hover: none), (pointer: coarse), (max-width: 767px)';
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

type Controller = {
  move(clientX: number, clientY: number, row: number): void;
  leave(): void;
  destroy(): void;
};

/**
 * One requestAnimationFrame loop for the preview box, running only while a tween is moving. The
 * box follows the pointer like gsap's `quickTo` (0.4 s power3.out, each pointer move restarts the
 * tween from where the box is now), scales in over 0.4 s and out over 0.3 s (power2.out), and the
 * cover strip slides one image per row (0.4 s power2.out). Values go straight to the elements.
 */
function createController(box: HTMLElement, strip: HTMLElement, count: number): Controller {
  const x = createTween(0);
  const y = createTween(0);
  const scale = createTween(0);
  const slide = createTween(0);
  const reduced = window.matchMedia(REDUCED_QUERY);
  const stripStep = 100 / count;
  let raf = 0;
  let shown = false;
  let row = -1;

  function write() {
    box.style.transform = `translate3d(${x.value}px,${y.value}px,0) translate(-50%,-50%) scale(${scale.value})`;
    strip.style.transform = `translate3d(0,${-slide.value * stripStep}%,0)`;
  }

  function frame(now: number) {
    raf = 0;
    // Every tween steps each frame (no short-circuit), then the loop continues if any is moving.
    const a = step(x, now);
    const b = step(y, now);
    const c = step(scale, now);
    const d = step(slide, now);
    write();
    if (a || b || c || d) raf = requestAnimationFrame(frame);
  }

  function kick() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function to(tween: typeof x, value: number, seconds: number, ease: typeof power2Out) {
    if (reduced.matches) snap(tween, value);
    else retarget(tween, value, performance.now(), seconds, ease);
  }

  return {
    move(clientX, clientY, index) {
      if (index >= 0 && index !== row) {
        // Fully hidden: appear at the pointer at once, no fly-in from the corner. Re-entering a row
        // while the box is still scaling out keeps its position, so it does not jump.
        if (previewEntry(scale.value) === 'snap') {
          snap(x, clientX);
          snap(y, clientY);
          snap(slide, index);
        } else {
          to(slide, index, 0.4, power2Out);
        }
        if (!shown) to(scale, 1, 0.4, power2Out);
        shown = true;
        row = index;
      }
      if (!shown) return;
      to(x, clientX, 0.4, power3Out);
      to(y, clientY, 0.4, power3Out);
      kick();
    },
    leave() {
      if (!shown) return;
      shown = false;
      row = -1;
      to(scale, 0, 0.3, power2Out);
      kick();
    },
    destroy() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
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
 * with that row's cover follows the cursor (desktop with a mouse only; decoration, so it is
 * hidden from assistive tech and keyboard focus never shows it).
 */
export function HoverPreview({ covers, children }: HoverPreviewProps) {
  const [enabled, setEnabled] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const controller = useRef<Controller | null>(null);

  useEffect(() => {
    const query = window.matchMedia(DISABLED_QUERY);
    const update = () => setEnabled(!query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    const strip = stripRef.current;
    if (!enabled || !box || !strip) return;
    const created = createController(box, strip, covers.length);
    controller.current = created;
    return () => {
      created.destroy();
      controller.current = null;
    };
  }, [enabled, covers.length]);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const target = event.target;
    const rowElement = target instanceof Element ? target.closest('[data-preview-row]') : null;
    const index = rowElement ? Number(rowElement.getAttribute('data-preview-row')) : -1;
    controller.current?.move(event.clientX, event.clientY, index);
  };

  return (
    <div onPointerMove={onMove} onPointerLeave={() => controller.current?.leave()}>
      {children}
      {enabled ? (
        <div
          ref={boxRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-50 overflow-hidden rounded-xs border border-line-strong bg-surface-alt will-change-transform"
          style={{
            width: BOX_W,
            height: BOX_H,
            transform: 'translate3d(0,0,0) translate(-50%,-50%) scale(0)',
          }}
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
        </div>
      ) : null}
    </div>
  );
}
