'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { RoomObjectId } from '@/lib/room/ids';

/** The panel element's id (hotspots point at it with aria-controls). Keep exporting it. */
export const PANEL_ELEMENT_ID = 'room-panel';

export type PanelProps = {
  /** The open object. */
  id: RoomObjectId;
  /** Heading: the object's label ("Projects"). The panel is labelled by it. */
  title: string;
  /** Small line above the heading ("The desk"). */
  where?: string;
  /** Accessible name of the close button. */
  closeLabel: string;
  /** Closes the panel (the room returns focus to the opener). */
  onClose: () => void;
  children?: ReactNode;
};

/**
 * Minimal room panel (wp4 replaces this file with the real one). Non-modal: the room stays
 * clickable. Focus moves in when it opens or switches object, Esc closes. Desktop: a side panel
 * on the right, ROOM_LAYOUT.panelWidth wide with ROOM_LAYOUT.panelGap around it. Phone: a bottom
 * sheet up to ROOM_LAYOUT.sheetRatio of the room's height. The camera rig frames the object in
 * the space this leaves, so keep these sizes in step with src/lib/room/layout.ts.
 */
export function Panel({ id, title, where, closeLabel, onClose, children }: PanelProps) {
  const panel = useRef<HTMLElement>(null);
  const titleId = `${PANEL_ELEMENT_ID}-title`;

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
  }, [id]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <section
      ref={panel}
      id={PANEL_ELEMENT_ID}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      data-room-panel={id}
      className="absolute inset-x-3 bottom-3 max-h-[64%] overflow-y-auto rounded-lg glass p-6 shadow-panel outline-none desk:inset-x-auto desk:top-5 desk:right-5 desk:bottom-5 desk:max-h-none desk:w-[min(420px,calc(100%-40px))]"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="absolute top-4 right-4 grid size-8 cursor-pointer place-items-center rounded-pill border border-line bg-surface-1 text-muted transition-colors duration-200 hover:border-line-strong hover:text-ink"
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
      {where ? (
        <p className="font-mono text-[11px] tracking-[0.14em] text-teal uppercase">{where}</p>
      ) : null}
      <h2
        id={titleId}
        className="mt-1.5 pr-10 text-[28px] leading-tight font-normal tracking-[-0.02em]"
      >
        {title}
      </h2>
      {children ? <div className="mt-4">{children}</div> : null}
    </section>
  );
}
