'use client';

import { useEffect, useRef } from 'react';
import {
  bayerThreshold,
  cellSize,
  fieldAt,
  gutterWidth,
  orangeness,
  parseColor,
  type DitherPointer,
  type Rgb,
} from '@/lib/dither';

/** Below this a gutter is too thin to bother (phones). */
const MIN_GUTTER = 24;
const FRAME_MS = 1000 / 30;
const POINTER_RADIUS = 140;
/** Opacity of a lit dot (0-255): light, never loud. */
const DOT_ALPHA = 150;

type Side = {
  canvas: HTMLCanvasElement;
  /** Added to the cell x so the two gutters show different patterns. */
  offset: number;
  left: number;
  /** One dot in CSS px (4 up to a 120 px gutter, bigger beyond). */
  cell: number;
  /** The pointer in this gutter's cell coordinates; mutated each frame, never reallocated. */
  local: DitherPointer;
  cols: number;
  rows: number;
  image: ImageData | null;
  pixels: Uint32Array | null;
};

function pack(color: Rgb): number {
  // ImageData is RGBA bytes; on little-endian a Uint32 reads as 0xAABBGGRR.
  return ((DOT_ALPHA << 24) | (color.b << 16) | (color.g << 8) | color.r) >>> 0;
}

function readColor(name: string, fallback: Rgb): Rgb {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name);
  return parseColor(value) ?? fallback;
}

/**
 * Bayer-dithered square dots in the two gutters outside the dashed frame: a slow noise field in
 * blue and orange, brightened softly around the pointer. Decoration only (aria-hidden, no pointer
 * events, behind the page). Absent on phones, one still frame with reduced motion, paused in a
 * hidden tab, 30 fps otherwise. The ImageData buffers are reused every frame.
 */
export function Dither() {
  const leftRef = useRef<HTMLCanvasElement>(null);
  const rightRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const leftCanvas = leftRef.current;
    const rightCanvas = rightRef.current;
    if (!leftCanvas || !rightCanvas) return;
    const sides: Side[] = [leftCanvas, rightCanvas].map((canvas, index) => ({
      canvas,
      offset: index * 913,
      left: 0,
      cell: 4,
      local: { x: 0, y: 0, radius: 0, strength: 0 },
      cols: 0,
      rows: 0,
      image: null,
      pixels: null,
    }));
    const contexts = sides.map((side) => side.canvas.getContext('2d'));
    if (contexts.some((ctx) => !ctx)) return;

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0, y: 0, strength: 0 };
    let pointerTarget = 0;
    let blue: number = pack({ r: 11, g: 99, b: 206 });
    let orange: number = pack({ r: 255, g: 74, b: 28 });
    let visible = false;
    let raf = 0;
    let last = 0;
    let pointerSeen = 0;

    function readColors() {
      blue = pack(readColor('--field', { r: 11, g: 99, b: 206 }));
      orange = pack(readColor('--signal', { r: 255, g: 74, b: 28 }));
    }

    function layout() {
      const viewport = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const gutter = gutterWidth(viewport);
      visible = gutter >= MIN_GUTTER;
      const cell = cellSize(gutter);
      for (let index = 0; index < sides.length; index++) {
        const side = sides[index];
        const { canvas } = side;
        canvas.style.display = visible ? 'block' : 'none';
        if (!visible) continue;
        side.cell = cell;
        side.local.radius = POINTER_RADIUS / cell;
        side.cols = Math.ceil(gutter / cell);
        side.rows = Math.ceil(height / cell);
        side.left = index === 0 ? 0 : viewport - gutter;
        canvas.width = side.cols;
        canvas.height = side.rows;
        canvas.style.width = `${side.cols * cell}px`;
        canvas.style.height = `${side.rows * cell}px`;
        const ctx = contexts[index];
        side.image = ctx ? ctx.createImageData(side.cols, side.rows) : null;
        side.pixels = side.image ? new Uint32Array(side.image.data.buffer) : null;
      }
    }

    function draw(t: number) {
      for (let index = 0; index < sides.length; index++) {
        const side = sides[index];
        const { pixels, image, cols, rows, local, offset } = side;
        const ctx = contexts[index];
        if (!pixels || !image || !ctx) continue;
        pixels.fill(0);
        local.x = (pointer.x - side.left) / side.cell + offset;
        local.y = pointer.y / side.cell;
        local.strength = pointer.strength;
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const gx = x + offset;
            if (fieldAt(gx, y, t, local) > bayerThreshold(x, y)) {
              pixels[y * cols + x] = orangeness(gx, y, t) > 0.5 ? orange : blue;
            }
          }
        }
        ctx.putImageData(image, 0, 0);
      }
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (now - last < FRAME_MS) return;
      last = now;
      // Any room stage layer (opening, open, closing): draw nothing, so the zoom and the room keep
      // the whole frame budget.
      if (document.querySelector('[data-room-stage]')) return;
      // The pointer's glow eases in and out; it fades away if the pointer leaves or rests.
      pointerTarget = now - pointerSeen < 2500 ? 1 : 0;
      pointer.strength += (pointerTarget - pointer.strength) * 0.12;
      draw(now / 1000 + 20);
    }

    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    function start() {
      stop();
      if (!visible) return;
      if (reducedQuery.matches) {
        pointer.strength = 0;
        draw(20);
        return;
      }
      if (document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointerSeen = performance.now();
    }

    function onResize() {
      layout();
      start();
    }

    readColors();
    layout();
    start();

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', start);
    reducedQuery.addEventListener('change', start);
    // The theme toggle swaps the class on <html>: read the colours again.
    const observer = new MutationObserver(() => {
      readColors();
      if (reducedQuery.matches) start();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', start);
      reducedQuery.removeEventListener('change', start);
    };
  }, []);

  const canvasClass = 'pointer-events-none fixed top-0 -z-10 hidden [image-rendering:pixelated]';
  return (
    <div aria-hidden="true" data-dither="">
      <canvas ref={leftRef} className={`${canvasClass} left-0`} />
      <canvas ref={rightRef} className={`${canvasClass} right-0`} />
    </div>
  );
}
