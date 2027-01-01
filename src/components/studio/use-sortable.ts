'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';

/** How near the top or bottom of the window the page starts to scroll along. */
const EDGE = 90;

/**
 * Dragging the items of a list or grid into order. Take hold of an item's handle: it changes places with
 * whatever is under the pointer as it goes. On the keyboard the arrow keys move it one place.
 * `onMove` puts item `id` where item `over` is; `onStep` moves it by one.
 */
export function useSortable({
  onMove,
  onStep,
  onDrop,
}: {
  onMove: (id: string, over: string) => void;
  onStep: (id: string, by: 1 | -1) => void;
  /** When it is let go, or after a step. */
  onDrop?: () => void;
}) {
  const items = useRef(new Map<string, HTMLElement>());
  const stop = useRef<(() => void) | null>(null);
  const [held, setHeld] = useState<string | null>(null);

  useEffect(() => () => stop.current?.(), []);

  const item = useCallback(
    (id: string) => (node: HTMLElement | null) => {
      if (node) items.current.set(id, node);
      else items.current.delete(id);
    },
    [],
  );

  const start = (id: string) => (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.focus();
    stop.current?.();
    let at = { x: event.clientX, y: event.clientY };
    let frame = 0;

    const place = () => {
      for (const [over, node] of items.current) {
        const box = node.getBoundingClientRect();
        const inside =
          at.x >= box.left && at.x <= box.right && at.y >= box.top && at.y <= box.bottom;
        if (!inside) continue;
        if (over !== id) onMove(id, over);
        return;
      }
    };
    const scroll = () => {
      const by = at.y < EDGE ? at.y - EDGE : Math.max(0, at.y - (window.innerHeight - EDGE));
      if (by !== 0) {
        window.scrollBy(0, by / 6);
        place();
      }
      frame = requestAnimationFrame(scroll);
    };
    const move = (next: globalThis.PointerEvent) => {
      at = { x: next.clientX, y: next.clientY };
      place();
    };
    const end = () => {
      stop.current?.();
      onDrop?.();
    };
    stop.current = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      stop.current = null;
      setHeld(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    frame = requestAnimationFrame(scroll);
    setHeld(id);
  };

  const keys = (id: string) => (event: KeyboardEvent<HTMLElement>) => {
    const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key] as
      1 | -1 | undefined;
    if (!by) return;
    event.preventDefault();
    const handle = event.currentTarget;
    onStep(id, by);
    onDrop?.();
    // It moved in the page, which takes the focus off it.
    requestAnimationFrame(() => handle.focus());
  };

  return {
    held,
    item,
    handle: (id: string) => ({ onPointerDown: start(id), onKeyDown: keys(id) }),
  };
}
