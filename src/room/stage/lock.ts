/**
 * Page scroll lock while the room is up, without the page jumping sideways when its scrollbar
 * goes away: the scrollbar's width is put back as padding on <body> and on the frame's fixed side
 * rules (`[data-frame-rules]`), so the page under the zoom stays exactly where it was.
 *
 * globals.css also hides the page's overflow while the room layer exists (for a direct load of
 * /room, before this runs); the padding is then measured with a probe.
 */

let locked: { overflow: string; padding: string } | null = null;
let padded: HTMLElement[] = [];

/** The width the page's scrollbar takes (or would take, if the page is already locked). */
function scrollbarWidth(): number {
  const html = document.documentElement;
  const shown = window.innerWidth - html.clientWidth;
  if (shown > 0) return shown;
  // Nothing to scroll: no scrollbar comes back on unlock.
  if (html.scrollHeight <= window.innerHeight) return 0;
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:absolute;top:-9999px;left:0;width:100px;height:100px;overflow:scroll;visibility:hidden';
  probe.style.setProperty(
    'scrollbar-width',
    getComputedStyle(html).getPropertyValue('scrollbar-width'),
  );
  document.body.appendChild(probe);
  const width = probe.offsetWidth - probe.clientWidth;
  probe.remove();
  return width;
}

function setGap(gap: number) {
  const value = gap > 0 ? `${gap}px` : '';
  for (const element of padded) element.style.paddingRight = '';
  padded = [];
  document.body.style.paddingRight = value || (locked?.padding ?? '');
  if (!value) return;
  for (const element of document.querySelectorAll<HTMLElement>('[data-frame-rules]')) {
    element.style.paddingRight = value;
    padded.push(element);
  }
}

/** Stops the page scrolling (programmatic scrolling still works). Safe to call twice. */
export function lockScroll(): void {
  const gap = scrollbarWidth();
  const html = document.documentElement;
  locked ??= { overflow: html.style.overflow, padding: document.body.style.paddingRight };
  html.style.overflow = 'hidden';
  setGap(gap);
}

/**
 * Measures the gap again (the page under the room may have changed height since the lock), so
 * the layout under the closing zoom is the one the page will have once unlocked.
 */
export function refreshScrollLock(): void {
  if (locked) setGap(scrollbarWidth());
}

export function unlockScroll(): void {
  if (!locked) return;
  for (const element of padded) element.style.paddingRight = '';
  padded = [];
  document.documentElement.style.overflow = locked.overflow;
  document.body.style.paddingRight = locked.padding;
  locked = null;
}
