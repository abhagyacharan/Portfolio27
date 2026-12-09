'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { RoomStill } from '@/components/site/RoomStill';
import { cn } from '@/lib/cn';
import { STILL_SIZE } from '@/lib/room/still';
import { RoomStageContext, type RoomStageApi } from './context';
import {
  centredScrollTop,
  clipPath,
  coverBox,
  flipToRect,
  IDENTITY,
  isOnScreen,
  isPlainClick,
  type Flip,
} from './flip';
import { lockScroll, refreshScrollLock, unlockScroll } from './lock';
import {
  loadGsap,
  loadRoomCode,
  loadStill,
  saveData,
  STILL_SIZES,
  wait,
  type Gsap,
} from './preload';
import type { StageRoomData } from './StageRoom';
import { hasWebGL } from '../webgl';

const loadStageRoom = () => import('./StageRoom');
// Server-rendered when the page starts with the room open (/room); otherwise fetched on intent.
const StageRoom = dynamic(loadStageRoom);

export const ROOM_PATH = '/room';

/** Set on the history entry the stage pushes: the path of the page under the room. */
const STAGE_KEY = '__roomStage';

/** The zoom (spec phase 7 §2). Only transform, clip-path and opacity are animated. */
const OPEN = { duration: 0.9, ease: 'power3.inOut' } as const;
const CLOSE = { duration: 0.8, ease: 'power3.inOut' } as const;
/** The layer fades in over the trigger's own look (the prompt's label goes, the photo stays). */
const FADE_IN = 0.2;
/** ...and fades out over the cell's own photo at the end of the zoom out. */
const FADE_OUT = 0.15;
/** No trigger on screen: a plain fade. */
const FADE_ONLY = 0.35;
/** Where the room is built ahead of time: a desktop with a mouse (phones build it on open). */
const WARM_QUERY = '(min-width: 56.25rem) and (hover: hover) and (pointer: fine)';
/** The cover photo fades off a room that was built ahead of time. */
const COVER_FADE = 0.35;
/** How long a click waits for GSAP and the decoded photo before it opens anyway. */
const START_WAIT_MS = 500;

type Phase = 'closed' | 'opening' | 'open' | 'closing';

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** The page path stored on the current history entry, when the stage pushed it. */
function pushedFrom(state: unknown): string | null {
  if (typeof state !== 'object' || state === null) return null;
  const value = (state as Record<string, unknown>)[STAGE_KEY];
  return typeof value === 'string' && value.startsWith('/') ? value : null;
}

/** The layer's own (untransformed) size: the viewport the room fills. */
function layerSize(layer: HTMLElement) {
  return { width: layer.offsetWidth, height: layer.offsetHeight };
}

/**
 * The flip that puts the layer over `target`, or null when there is no target on screen. A target
 * with a photo (the prompt cell) also gives the box its photo is drawn in, so the framing matches.
 */
function flipTo(target: HTMLElement | null, layer: HTMLElement): Flip | null {
  if (!target?.isConnected) return null;
  const viewport = layerSize(layer);
  // A trigger with a framed photo (the home card's thumbnail) zooms from that frame.
  const frame = target.querySelector<HTMLElement>('[data-room-photo]') ?? target;
  const rect = frame.getBoundingClientRect();
  if (!isOnScreen(rect, viewport)) return null;
  const photo = frame.querySelector('img')?.getBoundingClientRect();
  return flipToRect(viewport, rect, {
    radius: Number.parseFloat(getComputedStyle(frame).borderTopLeftRadius) || 0,
    image: STILL_SIZE,
    imageBox: photo && photo.width > 0 ? photo : undefined,
  });
}

/**
 * Where the room zooms back to: on home the prompt cell (scrolled to the middle of the viewport
 * first, instantly, under the room); otherwise the room button in the header that is on screen,
 * or the phone menu button. Null: the room just fades.
 */
function closeTarget(page: HTMLElement | null): HTMLElement | null {
  if (!page) return null;
  const prompt = page.querySelector<HTMLElement>('[data-room-prompt]');
  const promptBox = prompt?.getBoundingClientRect();
  if (prompt && promptBox && promptBox.height > 0) {
    window.scrollTo({
      top: centredScrollTop(promptBox, window.scrollY, window.innerHeight),
      behavior: 'instant',
    });
    return prompt;
  }
  const viewport = { width: window.innerWidth, height: window.innerHeight };
  for (const element of page.querySelectorAll<HTMLElement>(
    '[data-room-trigger], [data-room-menu]',
  )) {
    if (isOnScreen(element.getBoundingClientRect(), viewport)) return element;
  }
  return null;
}

type RoomStageProps = {
  room: StageRoomData;
  children: ReactNode;
};

/**
 * The room as an overlay of the site (spec phase 7 §2, ADR 0017). Wraps the page and renders a
 * fixed layer over it while the room is up.
 *
 * closed → opening → open → closing → closed.
 * - Opening: the layer starts as the trigger's box (the prompt cell, or the nav button) showing
 *   the room's photo, and grows to the viewport (transform + clip-path FLIP, GSAP). The URL
 *   becomes /room (history.pushState, which Next turns into usePathname). The live room mounts
 *   only once the zoom has ended (its shaders would stutter the zoom), under a copy of the photo
 *   that goes once the room's own still is on screen.
 * - Closing (the room's back link, browser Back): the reverse, to the prompt on home (scrolled
 *   into view first) or the nav button, with the live room still drawing inside; then the layer
 *   fades over the cell's own photo and unmounts, which frees the GPU.
 * - A direct load of /room starts open, rendered on the server: no flash of the page under it.
 * - Reduced motion: no zoom, the room swaps in and out at once.
 * While the room is up the page under it is inert and does not scroll.
 */
/** How long the page's opening animations run (home's name sweep is 1.5 s). Loading and building
 *  the room blocks the main thread, which freezes them (their custom properties animate there),
 *  so the room waits until they are over. */
const INTRO_MS = 1700;

/** Runs `task` once the intro is over and the browser is idle (or after `timeout`). Returns a cancel. */
function afterIntro(task: () => void, timeout: number): () => void {
  let idle: number | undefined;
  let fallback: ReturnType<typeof setTimeout> | undefined;
  const wait = setTimeout(() => {
    if ('requestIdleCallback' in window) idle = window.requestIdleCallback(task, { timeout });
    else fallback = setTimeout(task, 300);
  }, INTRO_MS);
  return () => {
    clearTimeout(wait);
    if (idle !== undefined) window.cancelIdleCallback(idle);
    if (fallback !== undefined) clearTimeout(fallback);
  };
}

export function RoomStage({ room, children }: RoomStageProps) {
  const pathname = usePathname();
  const [phase, setPhaseState] = useState<Phase>(() =>
    pathname === ROOM_PATH ? 'open' : 'closed',
  );
  // The photo laid over the room while it zooms and until the room's own still is painted.
  const [cover, setCover] = useState(false);
  const [backHref, setBackHref] = useState('/');
  // Desktop: the room is built once the page has loaded, hidden and paused, and stays mounted, so
  // opening it only has to show it.
  const [warm, setWarm] = useState(false);
  const warmWanted = useRef(false);
  const warmRef = useRef(false);
  useEffect(() => {
    warmRef.current = warm;
  }, [warm]);

  const phaseRef = useRef(phase);
  const pageRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const timeline = useRef<ReturnType<Gsap['timeline']> | null>(null);
  const gsapRef = useRef<Gsap | null>(null);
  // What opened the room (focus goes back to it if there is no target to close to).
  const opener = useRef<HTMLElement | null>(null);
  // An open() is waiting for GSAP or the photo.
  const starting = useRef(false);
  // Back pressed while the room was still zooming in: zoom out right after.
  const closeAfterOpen = useRef(false);
  // This document pushed a /room entry (so Back from the room is history.back()).
  const pushed = useRef(false);
  // The back link already called history.back(); ignore it until the zoom out has run.
  const leaving = useRef(false);
  const savedRestoration = useRef<ScrollRestoration | null>(null);
  const reopen = useRef<(() => void) | null>(null);

  /**
   * Moves to `next` and renders it now (the zoom needs the layer in the DOM in the same task).
   * Never call it synchronously from an effect: React does not allow flushSync there.
   */
  const commit = useCallback((next: Phase, coverOn?: boolean) => {
    phaseRef.current = next;
    flushSync(() => {
      setPhaseState(next);
      if (coverOn !== undefined) setCover(coverOn);
    });
  }, []);

  /** Stop the browser restoring scroll on Back/Forward while the stage owns the scroll. */
  const holdScroll = useCallback(() => {
    lockScroll();
    if (savedRestoration.current === null) {
      savedRestoration.current = history.scrollRestoration;
      history.scrollRestoration = 'manual';
    }
  }, []);
  const releaseScroll = useCallback(() => {
    unlockScroll();
    if (savedRestoration.current !== null) {
      history.scrollRestoration = savedRestoration.current;
      savedRestoration.current = null;
    }
  }, []);

  const preload = useCallback(() => {
    void loadGsap();
    void loadStill();
    void loadRoomCode(loadStageRoom);
  }, []);

  const finishOpen = useCallback(() => {
    timeline.current = null;
    const gsap = gsapRef.current;
    const targets = [layerRef.current, coverRef.current].filter(Boolean);
    if (gsap && targets.length > 0) gsap.set(targets, { clearProps: 'all' });
    commit('open');
    headingRef.current?.focus({ preventScroll: true });
    // A room built ahead of time is already drawn under the photo: fade the photo off it. (A room
    // built now drops the photo itself, once its own still is on screen.)
    if (warmRef.current) {
      const photo = coverRef.current;
      if (gsap && photo) {
        gsap.to(photo, { opacity: 0, duration: COVER_FADE, onComplete: () => setCover(false) });
      } else {
        setCover(false);
      }
    }
  }, [commit]);

  /** A layer that stays mounted (a warm room) keeps no zoom styles once it is put away. */
  const clearLayer = useCallback(() => {
    const targets = [layerRef.current, roomRef.current].filter(Boolean);
    if (gsapRef.current && targets.length > 0) gsapRef.current.set(targets, { clearProps: 'all' });
  }, []);

  const finishClose = useCallback(
    (target: HTMLElement | null) => {
      timeline.current = null;
      leaving.current = false;
      clearLayer();
      if (warmWanted.current) setWarm(true);
      commit('closed', false);
      releaseScroll();
      const focus = target?.isConnected ? target : opener.current;
      opener.current = null;
      if (focus?.isConnected) focus.focus({ preventScroll: true });
      // Forward was pressed during the zoom out: the URL is /room again.
      if (window.location.pathname === ROOM_PATH) reopen.current?.();
    },
    [commit, releaseScroll, clearLayer],
  );

  /** Gone at once (a link in the room went to another page, which is already rendered). */
  const dropRoom = useCallback(() => {
    timeline.current?.kill();
    timeline.current = null;
    closeAfterOpen.current = false;
    leaving.current = false;
    opener.current = null;
    // Called from the pathname effect: a plain update, not commit().
    phaseRef.current = 'closed';
    setPhaseState('closed');
    setCover(false);
    clearLayer();
    if (warmWanted.current) setWarm(true);
    releaseScroll();
  }, [releaseScroll, clearLayer]);

  const close = useCallback(async () => {
    if (phaseRef.current === 'opening') {
      closeAfterOpen.current = true;
      return;
    }
    if (phaseRef.current !== 'open') return;
    commit('closing');
    const reduced = prefersReducedMotion();
    const gsap = reduced ? null : await Promise.race([loadGsap(), wait(START_WAIT_MS, null)]);
    // (Read again: the room may have been dropped while GSAP loaded.)
    if ((phaseRef.current as Phase) !== 'closing') return;
    // Lay the page out as it will be once unlocked, then find (and scroll to) the target.
    refreshScrollLock();
    const target = closeTarget(pageRef.current);
    const layer = layerRef.current;
    if (!gsap || !layer) {
      finishClose(target);
      return;
    }
    gsapRef.current = gsap;
    const flip = flipTo(target, layer);
    const tl = gsap.timeline({ onComplete: () => finishClose(target) });
    if (flip) {
      gsap.set(layer, { transformOrigin: '0 0', willChange: 'transform, clip-path, opacity' });
      // Both ends of the clip written out: the computed value may be shortened, and GSAP pairs
      // the numbers in the two strings in order.
      tl.fromTo(
        layer,
        { x: 0, y: 0, scale: 1, clipPath: clipPath(IDENTITY.inset, 0) },
        {
          x: flip.x,
          y: flip.y,
          scale: flip.scale,
          clipPath: clipPath(flip.inset, flip.radius),
          duration: CLOSE.duration,
          ease: CLOSE.ease,
        },
        0,
      ).to(layer, { opacity: 0, duration: FADE_OUT, ease: 'power1.in' }, CLOSE.duration - FADE_OUT);
      // The live room is cropped to the layer's box, so it may only grow (a smaller photo would
      // leave gaps): on a wide screen the framing then matches the cell's photo as it lands.
      const room = roomRef.current;
      if (room && flip.innerScale > 1) {
        gsap.set(room, { transformOrigin: '50% 50%' });
        tl.to(room, { scale: flip.innerScale, duration: CLOSE.duration, ease: CLOSE.ease }, 0);
      }
    } else {
      tl.to(layer, { opacity: 0, duration: FADE_ONLY, ease: 'power1.out' });
    }
    timeline.current = tl;
  }, [commit, finishClose]);

  /**
   * Opens the room from `origin`. `push`: a click (the URL becomes /room). Without it the URL is
   * already /room (Forward, or a link) and the room opens from the prompt if it is on screen.
   */
  const openFrom = useCallback(
    async (origin: HTMLElement | null, push: boolean) => {
      if (phaseRef.current !== 'closed' || starting.current) return;
      starting.current = true;
      let gsap: Gsap | null = null;
      try {
        preload();
        const reduced = prefersReducedMotion();
        if (!reduced && origin) {
          [gsap] = await Promise.all([
            Promise.race([loadGsap(), wait(START_WAIT_MS, null)]),
            Promise.race([loadStill(), wait(START_WAIT_MS, undefined)]),
          ]);
        } else {
          // Out of the caller's effect (if any) before commit()'s flushSync.
          await Promise.resolve();
        }
      } finally {
        starting.current = false;
      }
      if (phaseRef.current !== 'closed') return;

      holdScroll();
      opener.current = origin;
      const from = window.location.pathname;
      commit('opening', true);
      if (push && from !== ROOM_PATH) {
        history.pushState({ [STAGE_KEY]: from }, '', ROOM_PATH);
        pushed.current = true;
        setBackHref(from);
      } else {
        const under = pushed.current ? pushedFrom(history.state) : null;
        setBackHref(under ?? '/');
      }

      const layer = layerRef.current;
      const photo = coverRef.current;
      const flip = gsap && layer ? flipTo(origin, layer) : null;
      if (!gsap || !layer || !flip) {
        finishOpen();
        return;
      }
      gsapRef.current = gsap;
      gsap.set(layer, { transformOrigin: '0 0', willChange: 'transform, clip-path, opacity' });
      const tl = gsap.timeline({
        onComplete: () => {
          finishOpen();
          if (closeAfterOpen.current) {
            closeAfterOpen.current = false;
            void close();
          }
        },
      });
      // fromTo renders its start at once: the layer is in place before its first paint (this is
      // the same task as the commit above).
      tl.fromTo(
        layer,
        {
          x: flip.x,
          y: flip.y,
          scale: flip.scale,
          clipPath: clipPath(flip.inset, flip.radius),
        },
        {
          x: 0,
          y: 0,
          scale: 1,
          clipPath: clipPath(IDENTITY.inset, 0),
          duration: OPEN.duration,
          ease: OPEN.ease,
        },
        0,
      ).fromTo(layer, { opacity: 0 }, { opacity: 1, duration: FADE_IN, ease: 'power1.out' }, 0);
      if (photo) {
        // The photo uncropped (so scaling it never leaves gaps), drawn as the cell draws it.
        const box = coverBox(layerSize(layer), STILL_SIZE);
        gsap.set(photo, {
          left: box.x,
          top: box.y,
          width: box.width,
          height: box.height,
          transformOrigin: '50% 50%',
          willChange: 'transform',
        });
        tl.fromTo(
          photo,
          { scale: flip.innerScale },
          { scale: 1, duration: OPEN.duration, ease: OPEN.ease },
          0,
        );
      }
      timeline.current = tl;
    },
    [close, commit, finishOpen, holdScroll, preload],
  );

  useEffect(() => {
    reopen.current = () => void openFrom(null, false);
  }, [openFrom]);

  const api = useMemo<RoomStageApi>(
    () => ({
      open: (origin) => {
        // On home every way in (the card, the nav button) zooms from the card: brought to the
        // middle of the viewport first, instantly, when it is not fully on screen.
        const card = pageRef.current?.querySelector<HTMLElement>('[data-room-prompt]');
        const box = card?.getBoundingClientRect();
        if (card && box && box.height > 0) {
          if (box.top < 0 || box.bottom > window.innerHeight) {
            window.scrollTo({
              top: centredScrollTop(box, window.scrollY, window.innerHeight),
              behavior: 'instant',
            });
          }
          void openFrom(card, true);
          return;
        }
        void openFrom(origin, true);
      },
    }),
    [openFrom],
  );

  /** The room's back link: zoom out, and put the URL back. */
  const onBack = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      if (!isPlainClick(event)) return;
      event.preventDefault();
      if (phaseRef.current !== 'open') return;
      if (leaving.current) return;
      if (pushed.current && pushedFrom(history.state) && location.pathname === ROOM_PATH) {
        // Back to the entry we pushed; popstate runs the zoom out. Once only (a held Enter or a
        // double click must not go back twice).
        leaving.current = true;
        history.back();
        return;
      }
      // Loaded at /room: the page under the room is home. The URL first (no new entry), then the
      // zoom out; Next renders the new pathname later, by when the stage is already closing.
      history.replaceState(null, '', '/');
      void close();
    },
    [close],
  );

  const onStillShown = useCallback(() => setCover(false), []);

  // Browser Back out of /room zooms the room out. (Forward into it is the pathname effect below,
  // once Next has rendered the restored page.)
  useEffect(() => {
    const onPopState = () => {
      leaving.current = false;
      if (window.location.pathname === ROOM_PATH) return;
      if (phaseRef.current === 'open' || phaseRef.current === 'opening') void close();
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [close]);

  // The URL changed under the stage: into /room (Forward, a link) opens the room, from the prompt
  // when it is on screen; away from /room while open (a link inside the room) drops it at once.
  useEffect(() => {
    const current = phaseRef.current;
    if (pathname === ROOM_PATH) {
      if (current !== 'closed' || starting.current) return;
      const prompt = pageRef.current?.querySelector<HTMLElement>('[data-room-prompt]') ?? null;
      const onScreen =
        prompt !== null &&
        isOnScreen(prompt.getBoundingClientRect(), {
          width: window.innerWidth,
          height: window.innerHeight,
        });
      void openFrom(onScreen ? prompt : null, false);
    } else if (current === 'open') {
      dropRoom();
    }
  }, [pathname, openFrom, dropRoom]);

  // Started open (a direct load of /room): hold the page and get the zoom out ready.
  useEffect(() => {
    if (phaseRef.current !== 'open') return;
    holdScroll();
    preload();
  }, [holdScroll, preload]);

  // Fetch the room on intent: hover or focus on anything that opens it.
  useEffect(() => {
    let done = false;
    const onIntent = (event: Event) => {
      if (done || !(event.target instanceof Element)) return;
      if (!event.target.closest('[data-room-trigger], [data-room-menu]')) return;
      done = true;
      preload();
    };
    document.addEventListener('pointerover', onIntent, { passive: true });
    document.addEventListener('focusin', onIntent);
    return () => {
      document.removeEventListener('pointerover', onIntent);
      document.removeEventListener('focusin', onIntent);
    };
  }, [preload]);

  // On home the prompt is right there: fetch the room when the browser is idle.
  useEffect(() => {
    if (pathname !== '/' || saveData()) return;
    return afterIntro(preload, 4000);
  }, [pathname, preload]);

  // Desktop: build the room once the page has loaded (hidden, paused after its first frame), so a
  // click only has to show it. Phones, Save-Data and browsers without WebGL build it on open.
  useEffect(() => {
    if (saveData() || !hasWebGL() || !window.matchMedia(WARM_QUERY).matches) return;
    let cancelled = false;
    const start = () => {
      preload();
      void loadRoomCode(loadStageRoom).then(() => {
        if (cancelled) return;
        warmWanted.current = true;
        // Mid-zoom the room mounts the usual way; it is kept once the zoom out ends.
        if (phaseRef.current === 'closed') setWarm(true);
      });
    };
    const cancel = afterIntro(start, 1500);
    return () => {
      cancelled = true;
      cancel();
    };
  }, [preload]);

  // Release everything if the stage goes away mid-flight.
  useEffect(
    () => () => {
      timeline.current?.kill();
      releaseScroll();
    },
    [releaseScroll],
  );

  const up = phase !== 'closed';
  const live = phase === 'open' || phase === 'closing' || warm;

  return (
    <RoomStageContext.Provider value={api}>
      {/* Hidden while the room covers it (no painting under the room); inert while the room is up. */}
      <div
        ref={pageRef}
        data-room-page=""
        inert={up}
        className={phase === 'open' ? 'invisible' : undefined}
      >
        {children}
      </div>
      {up || warm ? (
        <div
          ref={layerRef}
          // `data-room-stage` only while the room is up: a warm room put away is not on stage.
          data-room-stage={up ? '' : undefined}
          data-room-warm={warm ? '' : undefined}
          data-state={up ? phase : undefined}
          // The room has no dark mode: paper tokens inside, whatever the site's theme.
          data-theme="light"
          inert={!up || phase === 'closing'}
          aria-hidden={up ? undefined : true}
          className={cn(
            'fixed inset-0 z-40 overflow-hidden bg-bg text-ink',
            !up && 'pointer-events-none invisible',
          )}
        >
          <h1 ref={headingRef} tabIndex={-1} className="sr-only">
            {room.heading}
          </h1>
          {live ? (
            <div
              ref={roomRef}
              // Under the photo while it zooms in: not painted, so the zoom moves only the photo.
              className={cn('absolute inset-0', phase === 'opening' && 'invisible')}
            >
              <StageRoom
                room={room}
                backHref={backHref}
                onBack={onBack}
                onStillShown={onStillShown}
                closing={phase === 'closing'}
                // Paused until the zoom and the photo's fade are done: they get the whole frame.
                parked={phase === 'closed' || phase === 'opening' || cover}
              />
            </div>
          ) : null}
          {cover ? (
            <div ref={coverRef} aria-hidden="true" className="pointer-events-none absolute inset-0">
              <RoomStill alt="" sizes={STILL_SIZES} />
            </div>
          ) : null}
        </div>
      ) : null}
    </RoomStageContext.Provider>
  );
}
