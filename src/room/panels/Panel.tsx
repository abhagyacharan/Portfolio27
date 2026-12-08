'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ROOM_LAYOUT, isPhoneWidth } from '@/lib/room/layout';
import type { RoomObjectId } from '@/lib/room/ids';
import { ROOM_SURFACE } from '../RoomCorner';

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
 * object, Esc closes it (unless a dialog above it, the terminal, took that Esc). Square-ish like
 * every room overlay (ROOM_SURFACE). Desktop: a side panel on the right, ROOM_LAYOUT.panelWidth
 * wide with ROOM_LAYOUT.panelGap around it, starting below the room's corner controls. Phone: a
 * bottom sheet up to ROOM_LAYOUT.sheetRatio of the room's height, above the safe area. The camera rig frames the object in the space this leaves, so keep these sizes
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
      // A Radix dialog (the terminal) marks the Esc it used to close itself.
      if (event.key === 'Escape' && !event.defaultPrevented) onClose();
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
      className={cn(
        ROOM_SURFACE,
        // A touch more opaque than the corner: it holds reading text.
        'bg-bg/95',
        'absolute right-[max(0.75rem,env(safe-area-inset-right))] bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-[max(0.75rem,env(safe-area-inset-left))] flex max-h-[64%] flex-col shadow-panel outline-none focus-visible:outline-none',
        // Desktop: below the corner row (44 px buttons at 20 px from the top, then a 16 px gap).
        'desk:top-20 desk:right-5 desk:bottom-5 desk:left-auto desk:max-h-none desk:w-[min(420px,calc(100%-40px))]',
      )}
    >
      <header className="flex items-start justify-between gap-4 px-6 pt-6 pb-4">
        <div>
          <h2 id={titleId} className="type-title text-ink">
            {title}
          </h2>
          {where ? <p className="mt-1.5 type-body-s text-muted">{where}</p> : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          // 32 px square, 44 px hit area through the ::after.
          className="relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-xs border border-line-strong text-ink-soft transition-colors duration-200 ease-out-soft after:absolute after:-inset-1.5 hover:border-ink hover:text-ink"
        >
          <X aria-hidden="true" strokeWidth={1.75} className="size-4" />
        </button>
      </header>
      <div ref={body} className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
        {children}
      </div>
    </section>
  );
}
