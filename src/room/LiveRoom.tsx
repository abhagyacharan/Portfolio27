'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type ReactNode,
} from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { RoomUi } from '@/content/schemas';
import { cn } from '@/lib/cn';
import type { RoomLive } from '@/lib/live/types';
import type { RoomObjectId } from '@/lib/room/ids';
import type { TerminalData } from '@/lib/terminal/types';
import { Hotspots } from './Hotspots';
import { resetRoomLive, useRoomLive } from './live';
import { PANEL_ELEMENT_ID, Panel } from './panels/Panel';
import { ROOM_SURFACE, RoomCorner } from './RoomCorner';
import { RoomErrorBoundary } from './RoomErrorBoundary';
import { roomRuntime } from './runtime';
import { useRoomStore } from './store';
import { Terminal } from './terminal/Terminal';
import { TerminalLauncher } from './terminal/TerminalLauncher';
import { useTerminalHotkey } from './terminal/useTerminalHotkey';
import { hasWebGL } from './webgl';

// The only place the 3D code is imported: a separate chunk, fetched only when WebGL works.
const RoomCanvas = dynamic(() => import('./RoomCanvas'), { ssr: false });

type Support = 'unknown' | 'webgl' | 'none';

let support: Support | undefined;
const noSubscribe = () => () => {};
const getSupport = (): Support => (support ??= hasWebGL() ? 'webgl' : 'none');
const getServerSupport = (): Support => 'unknown';

function subscribeVisibility(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
}
const getPageVisible = () => document.visibilityState !== 'hidden';
const getServerPageVisible = () => true;

export type LiveRoomProps = {
  /** Room copy from content/pages.json (`roomUi`). */
  copy: RoomUi;
  /** The still (RoomStill), shown while the room loads and as the no-WebGL fallback. */
  still: ReactNode;
  /** Panel content per object, rendered on the server and passed in (wp4 fills these). */
  panels?: Partial<Record<RoomObjectId, ReactNode>>;
  /** What the terminal prints (`terminalData()`, built on the server). Without it, no terminal. */
  terminal?: TerminalData;
  /** Live data for the room's objects (`roomLive()`, built on the server). Absent: fallbacks. */
  live?: RoomLive;
  /** The way out ("Back to the page"), alone at the top right. */
  back?: { label: string; href: string };
  /**
   * Called when the way out is clicked; the room stage prevents the navigation and zooms the room
   * back into the page instead. Without it (or without JS) the link goes to `back.href`.
   */
  onBack?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /**
   * Called once the still has been decoded and painted (two frames after), so a copy of it laid
   * over the room (the stage's zoom photo) can go without a flash.
   */
  onStillShown?: () => void;
  /**
   * Built ahead of time and not on screen: draws its first frame (so the shaders are compiled),
   * then pauses; the terminal hotkey is off.
   */
  parked?: boolean;
  /** Extra content inside the room (FocusFromUrl). */
  children?: ReactNode;
  className?: string;
};

/**
 * The live room: the still until the canvas has drawn its first frame, then the canvas fades in
 * over it. Without WebGL the still stays, with the same hotspot buttons over it (named, always
 * shown). Over the canvas the buttons show only on keyboard focus. Rendering pauses while the
 * room is off screen or the tab is hidden.
 */
export function LiveRoom({
  copy,
  still,
  panels,
  terminal,
  live,
  back,
  onBack,
  onStillShown,
  parked = false,
  children,
  className,
}: LiveRoomProps) {
  const root = useRef<HTMLDivElement>(null);
  const stillLayer = useRef<HTMLDivElement>(null);
  const webgl = useSyncExternalStore(noSubscribe, getSupport, getServerSupport);
  const pageVisible = useSyncExternalStore(
    subscribeVisibility,
    getPageVisible,
    getServerPageVisible,
  );
  const [onScreen, setOnScreen] = useState(true);
  const [ready, setReady] = useState(false);
  // The canvas failed (load error, renderer error, lost context): show the still instead.
  const [broken, setBroken] = useState(false);
  const active = useRoomStore((state) => state.active);
  const close = useRoomStore((state) => state.close);
  // Hand the live data to the objects inside the canvas; fallbacks again once the room goes.
  useEffect(() => {
    useRoomLive.getState().setLive(live ?? {});
  }, [live]);
  useEffect(() => resetRoomLive, []);

  // `/` opens the terminal anywhere on the page (not only inside the room box).
  useTerminalHotkey(terminal !== undefined && !parked);

  // Tell the stage when the still is on screen (decoded, then two frames for the paint).
  useEffect(() => {
    if (!onStillShown) return;
    let cancelled = false;
    let frame = 0;
    const shown = () => {
      if (cancelled) return;
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (!cancelled) onStillShown();
        });
      });
    };
    const image = stillLayer.current?.querySelector('img');
    if (image) image.decode().then(shown, shown);
    else shown();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [onStillShown]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setOnScreen(entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Measure the open panel so the camera frames the object in the space it leaves.
  useEffect(() => {
    const element = active ? document.getElementById(PANEL_ELEMENT_ID) : null;
    if (!element) {
      roomRuntime.panel.width = 0;
      roomRuntime.panel.height = 0;
      return;
    }
    const observer = new ResizeObserver(() => {
      roomRuntime.panel.width = element.offsetWidth;
      roomRuntime.panel.height = element.offsetHeight;
      roomRuntime.invalidate?.();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [active]);

  // Give focus back to whatever opened the panel once it has closed (Esc, close button, a click
  // on empty space), after the DOM has updated.
  const previous = useRef(active);
  useEffect(() => {
    if (previous.current && !active) {
      // Only when focus was in the panel (now gone, so it fell to <body>): Esc pressed elsewhere
      // on the page must not pull focus into the room. Panels opened by ?focus= have no opener;
      // their hotspot takes focus instead.
      const focusLost = !document.activeElement || document.activeElement === document.body;
      const opener =
        useRoomStore.getState().opener ?? roomRuntime.hotspots[previous.current] ?? null;
      if (focusLost && opener?.isConnected) {
        // A hotspot under the panel was hidden by the projector; the panel is gone, so show it
        // now (the next frame would) or focus() would do nothing.
        if (opener.dataset.roomHotspot) opener.style.visibility = '';
        roomRuntime.restoringFocus = true;
        opener.focus({ preventScroll: true });
        roomRuntime.restoringFocus = false;
      }
    }
    previous.current = active;
  }, [active]);

  // The store outlives the page; start fresh next time the room mounts.
  useEffect(() => () => useRoomStore.setState({ active: null, hovered: null, opener: null }), []);

  const onReady = useCallback(() => setReady(true), []);
  const onBroken = useCallback(() => {
    setBroken(true);
    setReady(false);
  }, []);
  const fallback = webgl === 'none' || broken;
  const interactive = fallback || ready;
  const object = active ? copy.objects[active] : null;

  return (
    <div
      ref={root}
      role="group"
      aria-label={copy.label}
      className={cn('relative overflow-clip bg-bg', className)}
    >
      <div
        ref={stillLayer}
        aria-hidden={ready || undefined}
        className={cn(
          'absolute inset-0 transition-opacity duration-[500ms] ease-out',
          ready && 'opacity-0',
        )}
      >
        {still}
      </div>

      {webgl === 'webgl' && !broken ? (
        <div
          aria-hidden="true"
          className={cn(
            'absolute inset-0 opacity-0 transition-opacity duration-[500ms] ease-out',
            ready && 'opacity-100',
          )}
        >
          <RoomErrorBoundary onError={onBroken}>
            <RoomCanvas
              running={onScreen && pageVisible && !(parked && ready)}
              onReady={onReady}
              onLost={onBroken}
            />
          </RoomErrorBoundary>
        </div>
      ) : null}

      {children}

      {/* The time in Hyderabad, the light toggle once the canvas is drawn (never in the fallback)
          and the terminal at the top left; the way back alone at the top right. */}
      <RoomCorner clock={copy.clock} light={copy.light} relight={ready} back={back} onBack={onBack}>
        {terminal ? <TerminalLauncher label={terminal.ui.button} /> : null}
      </RoomCorner>

      {/* The hint, once the room can be clicked; it steps aside while a panel is open. */}
      <p
        className={cn(
          ROOM_SURFACE,
          'pointer-events-none absolute bottom-4 left-1/2 w-max max-w-[calc(100%-32px)] -translate-x-1/2 px-3.5 py-2 text-center text-sm text-ink transition-opacity duration-500 ease-out desk:bottom-6',
          interactive && !active ? 'opacity-100' : 'opacity-0',
        )}
      >
        {copy.hint}
      </p>

      <Hotspots copy={copy} mode={fallback ? 'still' : 'projected'} visible={interactive} />

      {/* A modal in a portal: where it sits in the tree does not matter. */}
      {terminal ? <Terminal data={terminal} inRoom /> : null}

      {active && object ? (
        <Panel
          id={active}
          title={object.label}
          where={object.where}
          closeLabel={copy.close}
          onClose={close}
        >
          {panels?.[active] ?? (
            <Link
              href={object.href}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink underline decoration-line-strong underline-offset-4 transition-colors duration-200 ease-out-soft hover:decoration-ink"
            >
              {copy.seeAll}
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          )}
        </Panel>
      ) : null}
    </div>
  );
}
