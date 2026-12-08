# Phase 7: smooth room, dark mode, home and footer

Status: in progress · Started 2026-12-08

The owner's feedback after phase 6. The main goal is a smooth zoom into the room and back out.
The rest is a list of site changes.

## 1. Goals

1. **The room opens and closes in place.** "Step into the room" zooms the room photo from where it
   sits up to full screen. "Back to the page" zooms the room back down into the same spot. There is
   no page load in between.
2. **One nav that never moves.** Every page shares a single header. A pill slides to the active
   link. "Step into my room" and the theme toggle sit on the right. The brand reads `ABC.`.
3. **Dark mode for the site.** Paper becomes an eggshell off-white, and ink is the dark theme. Theme
   changes crossfade. The room keeps its own time-of-day lighting and has no dark mode.
4. **Home:**
   - The About field gets a career timeline and two plain links (Get in touch, Résumé).
   - The room prompt shows the room photo.
   - Selected projects and Off the clock share one block, half and half.
5. **Footer:** an image background (a static grainy blue and orange gradient on black). The left
   side shows a short line with the per-letter hover. The links sit in a column on the right. There
   is a back-to-top button.
6. **Pages:**
   - The "In the room" links are removed, and the grey band stays as a partition.
   - Projects:
     - The GSAP hover preview.
     - Titles turn orange on hover without moving, and arrows turn blue.
     - The page title fills in from grey to ink on load.
   - Moves: the totals are gone, and the title gets the same fill.
7. **Texture:**
   - Longer, thicker, wider-spaced dashed rules.
   - Visible grain on the blue field.
   - A light, animated dither (blue and orange) in the empty side gutters that reacts to the
     cursor.

## 2. Decisions

- **GSAP is added** (the owner asked: "just use that GSAP animation library"). It replaces the
  in-house tween from ADR 0014 for the hover preview, and it drives the room zoom. ADR 0016
  supersedes 0014.
- **The room becomes an overlay of the site layout**, not a separate page:
  - Home, the subpages and `/room` share the `(site)` layout.
  - That layout holds a client `RoomStage`, which renders a fixed layer over the page.
  - Opening:
    - The layer starts as the trigger's rectangle (the home prompt cell or the nav button) and
      grows to the viewport. It uses a transform and clip-path FLIP, with the photo set to
      `object-fit: cover` so the framing matches.
    - The canvas mounts after the zoom, preloaded on hover or idle, and fades in over the photo.
    - The URL becomes `/room` through `history.pushState`.
  - Closing runs the same animation in reverse to the trigger (on home, scrolled into view first).
    Browser Back closes the room the same way.
  - A direct load of `/room` renders the home page with the room already open, so closing shrinks
    the room into the home prompt.
  - Without JavaScript the prompt is a plain link to `/room`.
  - With reduced motion the swap is instant.
  - ADR 0017 records this, replacing the view transition in ADR 0015.
- **Dark mode:**
  - It is a class on `<html>` (`.dark`), set before first paint by a small inline script (the CSP
    allows `'unsafe-inline'` scripts). The choice is saved in localStorage, and it follows the
    system setting until someone picks one.
  - The tokens reuse the ink values. The toggle crossfades through `document.startViewTransition`
    where the browser supports it.
- **The 3D bundle is still loaded only on demand** (next/dynamic, `ssr: false`), now from any page.
  CLAUDE.md's convention is updated to say so.
- **Timeline:** it runs from college, to the Accenture internship at about 40%, to the current
  Accenture role at about 80%. The line is solid up to that point, then dashed out to "What's
  next?". The current role's title and start date are placeholders for the owner to confirm.
- **Home drops the separate Work and Education sections.** The timeline in the About field covers
  them. The résumé moves next to "Get in touch".

## 3. Open for the owner (built with a default)

- The footer line. The default is "Say hello." Other options: "Let's talk.", "Find me online.",
  "Get in touch.", "Write to me.".
- The title and start date of the current Accenture role.
- The footer image: the static gradient for now. A real image can replace it later.

## Build plan

All packages run in the main checkout: there is not enough disk space for worktrees. The packages
running in parallel own separate files. Each agent runs typecheck, lint and unit tests but not
build or e2e, and the orchestrator commits.

### wp1: foundation (sonnet)
Files: package.json, pnpm-lock.yaml, src/styles/tokens.css, src/app/globals.css, src/app/layout.tsx,
src/app/page.tsx → src/app/(site)/page.tsx, src/app/(site)/layout.tsx,
src/components/site/home/HomePage.tsx (new), SubpageShell.tsx, SiteHeader.tsx, ThemeToggle.tsx
(new), src/lib/theme.ts (new), content/pages.json, content/site.json, src/content/schemas.ts,
src/components/ui/grid.tsx, src/app/not-found.tsx

### wp2: room stage, the zoom in and out (opus)
Depends on: wp1
Files: src/room/stage/* (new), src/room/RoomPrompt.tsx, src/room/LiveRoom.tsx,
src/app/(site)/room/page.tsx (moved from src/app/room), src/app/(site)/layout.tsx (stage only),
SiteHeader.tsx (room button only), globals.css (removing the room-open block),
tests/e2e/room.spec.ts, tests/e2e/live-room.spec.ts

### wp3: room scene and corner (sonnet)
Depends on: wp1 (parallel with wp2, wp4 and wp5)
Files: src/room/objects/**, src/room/registry.ts, src/room/Shell.tsx, src/lib/room/layout.ts,
src/lib/room/camera.ts (+ tests), src/room/RoomCorner.tsx

### wp4: home (sonnet)
Depends on: wp1
Files: src/components/site/home/** (except RoomPrompt), content/about.mdx, content/site.json
(timeline data), src/content/schemas.ts (timeline only), tests/e2e/site.spec.ts (home tests)

### wp5: pages, footer, dither (sonnet)
Depends on: wp1
Files: SiteFooter.tsx, BackToTop.tsx (new), Dither.tsx (new) and src/lib/dither.ts (+ test),
SubpageShell.tsx (mount dither), HoverPreview.tsx, ProjectGrid.tsx, PageHeader.tsx,
AccentTitle.tsx, RoomLink.tsx → Partition, the projects, moves, music and now pages,
src/lib/motion/* (delete), tests/e2e/moves.spec.ts
