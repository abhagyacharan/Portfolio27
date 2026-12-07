'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { ROOM_LAYOUT, isPhoneWidth } from '@/lib/room/layout';
import type { RoomObjectId } from '@/lib/room/ids';

/** The panel element's id (hotspots point at it with aria-controls). Keep exporting it. */
export const PANEL_ELEMENT_ID = 'room-panel';

export type PanelProps = {
  /** The open object. */
  id: RoomObjectId;
  /** Heading: the object's label ("Projects"). The panel is labelled by it. */
  title: string;
  /** Where in the room it is ("The desk"), shown under the heading in muted text. */
  where?: string;
  /** Accessible name of the close button. */
  closeLabel: string;
  /** Closes the panel (the room returns focus to the opener). */
  onClose: () => void;
  children?: ReactNode;
};

/**
 * The room panel. Non-modal: the room stays clickable. Focus moves in when it opens or switches
 * object, Esc closes. Desktop: a side panel on the right, ROOM_LAYOUT.panelWidth wide with
 * ROOM_LAYOUT.panelGap around it. Phone: a bottom sheet up to ROOM_LAYOUT.sheetRatio of the
 * room's height. The camera rig frames the object in the space this leaves, so keep these sizes
 * in step with src/lib/room/layout.ts. It slides in once (right on desktop, up on phones), unless
 * the visitor prefers reduced motion.
 */
export function Panel({ id, title, where, closeLabel, onClose, children }: PanelProps) {
  const panel = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const titleId = `${PANEL_ELEMENT_ID}-title`;

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    // Switching object shows the new content from its top.
    body.current?.scrollTo({ top: 0 });
  }, [id]);

  useEffect(() => {
    const element = panel.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const from = isPhoneWidth(window.innerWidth)
      ? 'translateY(24px)'
      : `translateX(${ROOM_LAYOUT.panelGap + 12}px)`;
    const animation = element.animate(
      [
        { opacity: 0, transform: from },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 380, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    );
    return () => animation.cancel();
  }, []);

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
      className="absolute inset-x-3 bottom-3 flex max-h-[64%] flex-col rounded-[18px] glass shadow-panel outline-none focus-visible:outline-none desk:inset-x-auto desk:top-5 desk:right-5 desk:bottom-5 desk:max-h-none desk:w-[min(420px,calc(100%-40px))]"
    >
      <header className="flex items-start justify-between gap-4 px-6 pt-6 pb-4">
        <div>
          <h2
            id={titleId}
            className="text-[28px] leading-[1.1] font-medium tracking-[-0.03em] text-ink"
          >
            {title}
          </h2>
          {where ? (
            <p className="mt-1.5 text-lg leading-snug light-word tracking-normal text-muted">
              {where}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-pill border border-line bg-surface-1 text-muted transition-colors duration-200 hover:border-line-strong hover:text-ink"
        >
          <X aria-hidden="true" className="size-3.5" />
        </button>
      </header>
      <div ref={body} className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
        {children}
      </div>
    </section>
  );
}
