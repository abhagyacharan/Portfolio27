'use client';

import { useEffect, useRef, useState } from 'react';
import type { RoomUi } from '@/content/schemas';
import { cn } from '@/lib/cn';
import { fillTemplate } from '@/lib/room/template';
import { coverPosition, isInside, labelSide } from '@/lib/room/still';
import { PANEL_ELEMENT_ID } from './panels/Panel';
import { ROOM_OBJECT_LIST, type RoomObjectId } from './registry';
import { roomRuntime } from './runtime';
import { useRoomStore } from './store';

type HotspotsProps = {
  copy: RoomUi;
  /**
   * `projected`: the canvas moves each button onto its object every frame.
   * `still`: no WebGL; buttons sit at the registry's still positions over the cover-fitted image.
   */
  mode: 'projected' | 'still';
  /** Hidden (and out of the Tab order) until the room underneath is ready. */
  visible: boolean;
};

/**
 * One real <button> per clickable object, over the canvas or the still, in the room's reading
 * order. Each opens its object's panel and becomes the element focus returns to.
 */
export function Hotspots({ copy, mode, visible }: HotspotsProps) {
  const layer = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const hovered = useRoomStore((state) => state.hovered);
  const active = useRoomStore((state) => state.active);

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

  const enter = (id: RoomObjectId) => useRoomStore.getState().hover(id);
  const leave = (id: RoomObjectId) => {
    if (useRoomStore.getState().hovered === id) useRoomStore.getState().hover(null);
  };

  return (
    <div
      ref={layer}
      className={cn('pointer-events-none absolute inset-0', !visible && 'invisible')}
    >
      {ROOM_OBJECT_LIST.map((object) => {
        const { id } = object;
        const label = copy.objects[object.copyKey].label;
        const on = hovered === id || active === id;
        let style: React.CSSProperties | undefined;
        let hidden = false;
        let side: 'left' | 'right' | undefined;
        if (mode === 'still') {
          const pos = coverPosition(object.still, box);
          hidden = box.width === 0 || !isInside(pos, box, 8);
          side = labelSide(pos.left, box.width);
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
            data-side={side}
            aria-label={fillTemplate(copy.hotspotLabel, { label })}
            aria-expanded={active === id}
            aria-controls={active === id ? PANEL_ELEMENT_ID : undefined}
            className={cn(
              'group pointer-events-auto absolute top-0 left-0 grid size-11 cursor-pointer place-items-center rounded-pill',
              hidden && 'invisible',
            )}
            style={style}
            onClick={(event) => {
              // A toggle (aria-expanded): the open object's hotspot closes its panel.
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
            <span aria-hidden="true" className="relative block size-[9px]">
              <span className="absolute inset-0 rounded-pill bg-teal opacity-70 motion-safe:animate-[ping_2.6s_cubic-bezier(0,0,0.2,1)_infinite]" />
              <span className="absolute inset-0 rounded-pill bg-teal shadow-dot" />
            </span>
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute top-1/2 left-full -translate-x-1 -translate-y-1/2 rounded-pill glass px-2.5 py-1 text-xs whitespace-nowrap text-ink opacity-0 transition-[opacity,translate] duration-200 ease-out-soft',
                'group-data-[side=left]:right-full group-data-[side=left]:left-auto',
                'group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100',
                on && 'translate-x-0 opacity-100',
              )}
            >
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
