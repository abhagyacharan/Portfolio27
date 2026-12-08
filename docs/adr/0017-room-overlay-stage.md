# 0017. The room is an overlay of the site layout, zoomed in and out in place

- Status: accepted (supersedes 0015)
- Date: 2026-12-09

## Context
Phase 6 opened the room as a separate route with React's `<ViewTransition>`. In use it felt like a
page load: the 3D bundle and the new page arrived during the morph, and there was no way back that
reversed the motion. The owner wants the inspiration site's behaviour: the room photo zooms from
where it sits to full screen, and "Back to the page" zooms it back into the same spot.

## Decision
- Home, the subpages and `/room` share the `(site)` layout. It renders a client `RoomStage`
  (`src/room/stage/`) around the page, with the room's server data (panels, terminal, live values).
- Opening measures the trigger (the home prompt cell or the header's "Step into my room") and runs
  a gsap FLIP on a fixed layer: transform plus clip-path from the trigger's rectangle to the
  viewport, with the photo cover-fitted so the framing matches. The canvas mounts only after the
  zoom (its code preloaded on hover, focus or idle) and fades in over the photo.
- The URL becomes `/room` with `history.pushState`; Back and the room's back link run the reverse
  zoom into the prompt (scrolled into view) or the header button. A direct load of `/room` renders
  the home page with the room open (server-rendered, no flash), so closing lands on home.
- The page underneath is `inert` and scroll-locked while the room is up. Reduced motion swaps
  instantly. Without JavaScript the prompt is a plain link to `/room`.

## Alternatives considered
- **View transitions across routes (ADR 0015)**: no control over when the canvas mounts, and the
  reverse needs the old page back, which a route change does not keep.
- **Parallel/intercepting routes for a modal**: the same data plumbing with more routing rules and
  no gain over pushState.

## Consequences
- Every (site) page carries the room's data in its payload (about 13 KB) and revalidates every 60 s
  (the layout reads live data). The layout persists across soft navigations, so it is fetched once
  per visit.
- The 3D bundle is loaded on demand from any page, not only `/` and `/room` (CLAUDE.md updated).
