'use client';

import { useEffect, type ReactNode } from 'react';
import { Clock3, Moon, Sun, Sunrise, Sunset, type LucideIcon } from 'lucide-react';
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
  /** Extra buttons after the toggle (the terminal launcher goes here). */
  children?: ReactNode;
};

/**
 * The room's corner: the time in Hyderabad and the light toggle (auto → morning → day → evening →
 * night → auto). Bottom-left of the room in a wide room; in a narrow one (phones) it moves to the
 * top-right, clear of the hint and the no-WebGL note at the bottom and the panel's bottom sheet,
 * and below the page link at the top-left (44 px tall at 22 px), which is as wide as half a phone.
 * It also keeps the room's clock running for the lights and the sky.
 */
export function RoomCorner({ clock, light, relight, children }: RoomCornerProps) {
  useHyderabadClock();
  const minutes = useRoomStore((state) => state.clock);
  const look = useRoomStore((state) => state.look);
  const cycleLook = useRoomStore((state) => state.cycleLook);

  const current = fillTemplate(light.button, { look: light[look ?? 'auto'] });
  const next = light[nextLookOverride(look) ?? 'auto'];
  const Icon = ICONS[look ?? 'auto'];

  return (
    <div className="@container pointer-events-none absolute inset-0">
      <div className="absolute top-[76px] right-[22px] flex flex-col items-end gap-2 @[44rem]:top-auto @[44rem]:right-auto @[44rem]:bottom-[22px] @[44rem]:left-[22px] @[44rem]:items-start">
        {minutes !== null ? (
          // Ambient, not news: no live region.
          <time
            dateTime={clockDateTime(minutes)}
            className="rounded-pill glass px-3 py-1.5 font-mono text-xs text-ink-soft"
          >
            {fillTemplate(clock, { time: clockLabel(minutes) })}
          </time>
        ) : null}
        {relight || children ? (
          <div className="pointer-events-auto flex items-center gap-2">
            {relight ? (
              <button
                type="button"
                onClick={cycleLook}
                aria-label={fillTemplate(light.action, { current, next })}
                className={cn(
                  'inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-pill glass px-3.5 text-xs font-medium text-ink',
                  'transition-colors duration-200 ease-out-soft hover:border-line-strong',
                )}
              >
                <Icon aria-hidden="true" className="size-3.5 text-teal" />
                {current}
              </button>
            ) : null}
            {/* The terminal launcher (phase 3 wp3) is passed in here as children. */}
            {children}
          </div>
        ) : null}
      </div>
    </div>
  );
}
