'use client';

import { useEffect, type MouseEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, Clock3, Moon, Sun, Sunrise, Sunset, type LucideIcon } from 'lucide-react';
import type { RoomUi } from '@/content/schemas';
import { cn } from '@/lib/cn';
import { fillTemplate } from '@/lib/room/template';
import {
  clockDateTime,
  clockLabel,
  hyderabadClock,
  nextLookOverride,
  type Look,
} from '@/lib/room/time-of-day';
import { useRoomStore } from './store';

/** How often the clock is read again (it also re-reads when the tab becomes visible). */
const CLOCK_INTERVAL_MS = 30_000;

const ICONS: Record<Look | 'auto', LucideIcon> = {
  auto: Clock3,
  morning: Sunrise,
  day: Sun,
  evening: Sunset,
  night: Moon,
};

/**
 * The surface of every overlay over the room: a square-ish box (4 px radius), a hairline border
 * and a nearly opaque paper fill with a blur behind it, so it reads on the light room by day and
 * on the dim room at night alike.
 */
export const ROOM_SURFACE = 'border border-line-strong bg-bg/90 backdrop-blur-md';

/**
 * A button or link in the room's corner (back, light, terminal): ROOM_SURFACE at 44 px tall with
 * a 14 px label (12 px side padding on phones, so back and clock share a row at 375 px). Icons inside: `size-3.5`, stroke 1.75, current colour.
 */
export const ROOM_CONTROL = cn(
  ROOM_SURFACE,
  'inline-flex min-h-11 cursor-pointer items-center gap-2 px-3 text-sm font-medium text-ink no-underline desk:px-3.5',
  'transition-colors duration-200 ease-out-soft hover:border-ink hover:bg-bg',
);

/** Reads the time in Hyderabad into the room store now, every 30 s and when the tab returns. */
function useHyderabadClock() {
  useEffect(() => {
    const tick = () => useRoomStore.getState().setClock(hyderabadClock(new Date()).minutesOfDay);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') tick();
    };
    tick();
    const timer = window.setInterval(tick, CLOCK_INTERVAL_MS);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
}

export type RoomCornerProps = {
  /** `roomUi.clock`: "{time} in Hyderabad". */
  clock: RoomUi['clock'];
  /** `roomUi.light`: the toggle's labels. */
  light: RoomUi['light'];
  /** Show the light toggle (false without WebGL: there is nothing to relight). */
  relight: boolean;
  /** The way out of the room ("Back to the page", to `/`), alone in the top right. */
  back?: { label: string; href: string };
  /**
   * Called when the back link is clicked (the caller may prevent the default and close the room
   * with an animation). Without JS the link still goes to `back.href`.
   */
  onBack?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /** Extra buttons after the toggle, top left (the terminal launcher goes here). */
  children?: ReactNode;
};

/**
 * The room's corners. Top left: the time in Hyderabad, the light toggle (auto, morning, day,
 * evening, night, auto) and the terminal button. Top right: only the way back to the page. The DOM
 * (and so the Tab) order is the visual order, left to right: clock (not focusable), light,
 * terminal, then the back link. One row each on desktop. On a phone the sides swap: the back link,
 * shrunk to its arrow (its label stays for screen readers), sits top left, and the clock, light
 * and terminal stack top right, one under another, clear of the panel's bottom sheet. Kept inside the safe area. It also keeps the
 * room's clock running for the lights and the sky.
 */
export function RoomCorner({ clock, light, relight, back, onBack, children }: RoomCornerProps) {
  useHyderabadClock();
  const minutes = useRoomStore((state) => state.clock);
  const look = useRoomStore((state) => state.look);
  const cycleLook = useRoomStore((state) => state.cycleLook);

  const current = fillTemplate(light.button, { look: light[look ?? 'auto'] });
  const next = light[nextLookOverride(look) ?? 'auto'];
  const Icon = ICONS[look ?? 'auto'];

  return (
    <div className="pointer-events-none absolute top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] left-[max(0.75rem,env(safe-area-inset-left))] flex items-start justify-between gap-2 max-desk:flex-row-reverse desk:top-[max(1.25rem,env(safe-area-inset-top))] desk:right-[max(1.25rem,env(safe-area-inset-right))] desk:left-[max(1.25rem,env(safe-area-inset-left))]">
      <div className="flex min-w-0 flex-col items-end gap-2 desk:flex-row desk:flex-wrap desk:items-center desk:justify-start">
        {minutes !== null ? (
          // Ambient, not news: no live region.
          <time
            dateTime={clockDateTime(minutes)}
            className={cn(
              ROOM_SURFACE,
              'inline-flex min-h-11 items-center px-3 font-mono text-xs text-ink-soft desk:px-3.5',
            )}
          >
            {fillTemplate(clock, { time: clockLabel(minutes) })}
          </time>
        ) : null}
        {relight ? (
          <button
            type="button"
            onClick={cycleLook}
            aria-label={fillTemplate(light.action, { current, next })}
            className={cn(ROOM_CONTROL, 'pointer-events-auto')}
          >
            <Icon aria-hidden="true" strokeWidth={1.75} className="size-3.5" />
            {current}
          </button>
        ) : null}
        {/* The terminal launcher, passed in by LiveRoom. */}
        {children ? <div className="pointer-events-auto flex">{children}</div> : null}
      </div>
      {back ? (
        <Link
          href={back.href}
          onClick={onBack}
          className={cn(
            ROOM_CONTROL,
            'pointer-events-auto shrink-0 max-desk:w-11 max-desk:justify-center max-desk:px-0',
          )}
        >
          <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="size-3.5" />
          <span className="max-desk:sr-only">{back.label}</span>
        </Link>
      ) : null}
    </div>
  );
}
