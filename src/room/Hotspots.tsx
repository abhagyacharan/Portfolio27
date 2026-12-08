'use client';

import { useEffect, useRef, useState } from 'react';
import type { RoomUi } from '@/content/schemas';
import { cn } from '@/lib/cn';
import { fillTemplate } from '@/lib/room/template';
import { coverPosition, isInside } from '@/lib/room/still';
import { PANEL_ELEMENT_ID } from './panels/Panel';
import { ROOM_OBJECT_LIST, type RoomObjectId } from './registry';
import { ROOM_SURFACE } from './RoomCorner';
import { roomRuntime } from './runtime';
import { useRoomStore } from './store';

type HotspotsProps = {
  copy: RoomUi;
  /**
   * `projected`: the canvas moves each button onto its object every frame. The buttons are
   * invisible (pointer visitors use the objects themselves) until one has keyboard focus.
   * `still`: no WebGL; the buttons sit at the registry's still positions over the cover-fitted
   * image and always show their names (the still does not react to the pointer).
   */
  mode: 'projected' | 'still';
  /** Hidden (and out of the Tab order) until the room underneath is ready. */
  visible: boolean;
};

/**
 * One real <button> per clickable object, over the canvas or the still, in the room's reading
 * order, named after its object. Each opens its object's panel and becomes the element focus
 * returns to. Over the canvas a button shows only while it has keyboard focus (`:focus-visible`):
 * no dots, no hints; hovering an object lifts it instead.
 */
export function Hotspots({ copy, mode, visible }: HotspotsProps) {
  const layer = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });

  // The still mode needs the layer size to map image percentages onto the cover-fitted image.
  useEffect(() => {
    const element = layer.current;
    if (mode !== 'still' || !element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setBox({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [mode]);

  const active = useRoomStore((state) => state.active);
  const enter = (id: RoomObjectId) => useRoomStore.getState().hover(id);
  const leave = (id: RoomObjectId) => {
    if (useRoomStore.getState().hovered === id) useRoomStore.getState().hover(null);
  };
  const still = mode === 'still';

  return (
    <div
      ref={layer}
      className={cn('pointer-events-none absolute inset-0', !visible && 'invisible')}
    >
      {ROOM_OBJECT_LIST.map((object) => {
        const { id } = object;
        const label = copy.objects[object.copyKey].label;
        let style: React.CSSProperties | undefined;
        let hidden = false;
        if (still) {
          const pos = coverPosition(object.still, box);
          hidden = box.width === 0 || !isInside(pos, box, 8);
          style = {
            transform: `translate3d(${pos.left}px, ${pos.top}px, 0) translate(-50%, -50%)`,
          };
        }
        return (
          <button
            key={id}
            ref={(element) => {
              roomRuntime.hotspots[id] = element;
            }}
            type="button"
            data-room-hotspot={id}
            aria-label={fillTemplate(copy.hotspotLabel, { label })}
            aria-expanded={active === id}
            aria-controls={active === id ? PANEL_ELEMENT_ID : undefined}
            className={cn(
              ROOM_SURFACE,
              'absolute top-0 left-0 inline-flex min-h-11 cursor-pointer items-center px-3.5 text-sm font-medium whitespace-nowrap text-ink',
              still
                ? 'pointer-events-auto transition-colors duration-200 ease-out-soft hover:border-ink hover:bg-bg'
                : // Out of sight and out of the pointer's way until keyboard focus lands on it.
                  'pointer-events-none opacity-0 focus-visible:pointer-events-auto focus-visible:opacity-100',
              hidden && 'invisible',
            )}
            style={style}
            onClick={(event) => {
              // A toggle (aria-expanded): the open object's button closes its panel.
              const store = useRoomStore.getState();
              if (store.active === id) store.close();
              else store.open(id, event.currentTarget);
            }}
            onPointerEnter={(event) => {
              if (event.pointerType !== 'touch') enter(id);
            }}
            onPointerLeave={() => leave(id)}
            // Keyboard focus lifts the object too; focus given back when the panel closes does not.
            onFocus={(event) => {
              if (!roomRuntime.restoringFocus && event.currentTarget.matches(':focus-visible'))
                enter(id);
            }}
            onBlur={() => leave(id)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
