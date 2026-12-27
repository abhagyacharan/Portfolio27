# 0018. Desktop builds the room ahead of time

- Status: superseded by 0024
- Date: 2026-12-09

## Context

Opening the room built it on the click: the 3D scene mounted once the zoom ended, and the GPU then
compiled its shaders while the still photo showed. On a GTX 1650 the live room appeared about
2.3 s after the click, with a frozen frame of about 1.1 s in between. The site that inspired the
room (adityaoberai.com) feels instant because its scene is built as the page loads, behind its
intro, so entering only reveals it. Same library, same work in the browser: the difference is when.

## Decision

On a desktop with a mouse (`min-width: 56.25rem`, `hover: hover`, `pointer: fine`), with WebGL and
without Save-Data, the room stage mounts the live room once the page has loaded (idle callback),
in its fixed layer: invisible, inert, `aria-hidden`, without `data-room-stage`, and paused after its
first frame (so the shaders are compiled). It stays mounted across pages. Opening only shows it:
the zoom moves the photo with the room hidden underneath, then the photo fades off the already
drawn room. Phones and everything else still build the room on open (ADR 0017).

## Alternatives considered

- **Build on hover or focus of a trigger**: too late for a quick click, and the shader compile
  freezes the page right where the cursor is.
- **Compile the shaders asynchronously on open** (`compileAsync`): shortens the freeze but keeps the
  wait; the scene still has to be built after the click.
- **Pre-build on phones too**: GPU memory and battery for visitors who may never open the room.

## Consequences

- The live room appears about 1 s sooner (1.3 s after the click, 0.9 s of which is the zoom) and the
  long freeze is gone.
- Desktop pages download three.js once the page has loaded, and keep a paused WebGL context. The
  "no three.js on subpages" check is now phone-only.
- The layer outlives a close: GSAP props are cleared on close and drop, the terminal hotkey is off
  while parked, and e2e runs with `--workers=2` (software WebGL in headless Chrome is heavy).
