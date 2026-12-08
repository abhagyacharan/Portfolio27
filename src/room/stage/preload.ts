import { getImageProps } from 'next/image';
import { hasWebGL } from '../webgl';

/**
 * Everything the room needs, fetched before it is needed, once per page load:
 *
 * - GSAP (the zoom) and the photo the layer zooms (decoded, at the size the full-screen layer
 *   will ask for), which the opening waits for, briefly;
 * - the room's code (LiveRoom, and the 3D canvas chunk with three.js when WebGL works), which only
 *   has to be ready by the time the zoom ends.
 *
 * Called on hover or focus of anything that opens the room, on idle on the home page, and when
 * the room starts open (for the zoom out).
 */

export type Gsap = (typeof import('gsap'))['gsap'];

/** The room's still, as the full-screen layer and LiveRoom draw it (RoomStill, sizes 100vw). */
export const STILL_SRC = '/room-preview.png';
export const STILL_SIZES = '100vw';

let gsapPromise: Promise<Gsap | null> | null = null;
let stillPromise: Promise<void> | null = null;
let codePromise: Promise<unknown> | null = null;

/** GSAP, loaded once; null if the chunk failed (the room then opens without the zoom). */
export function loadGsap(): Promise<Gsap | null> {
  gsapPromise ??= import('gsap').then(
    (module) => module.gsap,
    () => {
      gsapPromise = null;
      return null;
    },
  );
  return gsapPromise;
}

/** The still, fetched and decoded at the size the full-screen layer uses. Never rejects. */
export function loadStill(): Promise<void> {
  if (stillPromise) return stillPromise;
  const { props } = getImageProps({ src: STILL_SRC, alt: '', fill: true, sizes: STILL_SIZES });
  const image = new Image();
  if (props.sizes) image.sizes = props.sizes;
  if (props.srcSet) image.srcset = props.srcSet;
  image.src = props.src;
  stillPromise = image.decode().catch(() => undefined);
  return stillPromise;
}

/**
 * The room's code: LiveRoom (the same import the stage gives next/dynamic, so it is one chunk)
 * and, only when WebGL works, the canvas chunk LiveRoom loads (three.js stays off browsers that
 * cannot use it).
 */
export function loadRoomCode(loadLiveRoom: () => Promise<unknown>): Promise<unknown> {
  codePromise ??= Promise.all([
    loadLiveRoom(),
    hasWebGL() ? import('../RoomCanvas') : Promise.resolve(null),
  ]).catch(() => {
    codePromise = null;
  });
  return codePromise;
}

/** Resolves after `ms`, with `value`. */
export function wait<T>(ms: number, value: T): Promise<T> {
  return new Promise((resolve) => window.setTimeout(() => resolve(value), ms));
}

/** The visitor asked for less data: no speculative downloads (hover and click still load). */
export function saveData(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return connection?.saveData === true;
}
