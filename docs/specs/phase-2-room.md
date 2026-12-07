# Phase 2: The room

Status: building (plan and defaults approved 2026-12-07)
Started: 2026-12-07
PRD: [../prd.md](../prd.md) §3, §4.2, §5.1, §8, §11 stage 2 · ADR: [0006](../adr/0006-react-three-fiber.md),
[0011](../adr/0011-shadcn-ui-components.md) · Reference: `prototype/index.html` (frozen)

## 1. Goal

The live room replaces the still on the home page and fills `/room`. It's the prototype ported to
React Three Fiber, with the new objects (gaming desk, helmet on its wall holder, bike with shoes and
wall map), clickable objects with real `<button>` hotspots, glass panels with content from
`content/`, `?focus=` deep links, and a fallback that works without WebGL.

Not yet: time-of-day lighting and the terminal (phase 3), live data on the objects (phase 4). The
window shows the prototype's night sky; the monitors show static screens.

## 2. In scope

### 2.1 Stack and loading (ADR 0006, CLAUDE.md Conventions)
- Add `three`, `@react-three/fiber`, `@react-three/drei`, `zustand` (all in the stack), `@types/three`
  (dev).
- Everything 3D lives in `src/room/`. The canvas is loaded with `next/dynamic` (`ssr: false`) on `/`
  and `/room` only. Subpages must not ship any three.js code.
- The home text column stays server HTML and shows before any 3D code loads. While the room loads,
  `public/room-preview.png` sits in its place (no layout shift); the canvas fades in over it.
- Room state shared between the canvas and the HTML overlay lives in the Zustand store
  `src/room/store.ts`: `active` (open object id or null), `hovered`, `touched` (first interaction
  happened), plus actions `open(id, opener?)`, `close()`, `hover(id | null)`.

### 2.2 The scene (PRD §5.1; prototype look)
- Orthographic isometric camera, same angle, framing and lighting as the prototype (sun with soft
  shadows through the window, blue fill, warm lamp, monitor glow, teal neon). ACES tone mapping.
- Room shell: floor, two walls, skirting, window (static night sky), neon "hello, world" sign, dust in
  the window light.
- Objects (one component per object in `src/room/objects/`, built from primitives in the prototype's
  flat low-poly style):

  | id | Object | Opens | Notes |
  |---|---|---|---|
  | `desk` | Gaming desk: two monitors, RGB strip under the desk, keyboard, mouse, headset, gaming chair, lamp | Projects | Left monitor: static "latest commit" screen (phase 4 makes it live). Right monitor: static editor or game scene. |
  | `bike` | Bike leaning on the back wall, running shoes on the floor, wall map with pinned routes above | Moves | One clickable group. Pins are decorative until phase 4. Takes the prototype's polaroid spot. |
  | `records` | Record player with speakers and a record cabinet | Music | Record spins. |
  | `corkboard` | Corkboard with sticky notes | Now | Notes are decorative until phase 3/4. |
  | `shelf` | Shelf: lanyard, framed degree, books, small things | About | Replaces the prototype's "Collectibles". |
  | (decor) | Helmet on a wall-mounted holder above the desk: white full-face, smoked black visor | none | Not clickable. |
  | (decor) | Rug, plant, beanbag, jacket on the chair, water bottle, hoodie on the floor, a few cables | none | |

- Ambient life: dust drifting, record spinning, monitor glow, RGB strip slowly cycling, neon flicker
  now and then. All of it stops with `prefers-reduced-motion` (the record and RGB hold still).

### 2.3 Interaction (PRD §4.2)
- Hover an object: it lifts slightly (~0.06 units) and takes a faint teal tint; its hotspot label shows.
- Click an object or its hotspot: the camera eases in so the object sits left of centre (desktop) or
  above the sheet (phone), and the panel opens. Clicking another object switches. Clicking empty
  space, Esc, or the close button closes and eases the camera back.
- Gentle mouse parallax; off for touch and with reduced motion.
- Hotspots: a real `<button>` per clickable object, absolutely positioned over the canvas at the
  object's anchor, labelled "Open <label>", visible focus ring, pulsing dot (no pulse with reduced
  motion). Tab order follows the reading order of the room.
- Hint at the bottom of the room: "Click anything with a glowing dot" (from `content/pages.json`),
  faded out after the first interaction.
- Load: the camera starts slightly zoomed out and eases in (skipped with reduced motion).

### 2.4 Panels (PRD §4.2)
- One panel component, glass, slides in from the right on desktop (~420 px), bottom sheet on phones.
  Non-modal: the room stays clickable behind it. Focus moves into the panel on open and back to the
  opener on close; Esc closes; the panel has a heading and is labelled by it.
- Content per object, server-rendered from `content/` loaders and passed into the client room as
  props (RSC slots), so no content JSON is duplicated in the client bundle:
  - **desk / Projects:** featured projects (title, one-liner, stack), the work line.
  - **bike / Moves:** the phase 1 "syncing soon" state, compact.
  - **records / Music:** the first 4 entries on repeat.
  - **corkboard / Now:** the now lines, with the updated date.
  - **shelf / About:** the two-sentence about and education.
- Every panel ends with "See all →" to its page (PRD §3).

### 2.5 Links in and out (PRD §3, §4.1)
- `/?focus=<id>` and `/room?focus=<id>` open that object's panel on load (ids from the table; an
  unknown id is ignored). Read on the client so the pages stay static.
- Every subpage (Projects, Moves, Music, Now, About) shows a small "In the room: the <object> →" link
  to `/?focus=<id>`.
- Home "Off the clock" tiles open their room panel when the room is running (on phones the room
  scrolls into view first). They stay real links to the pages, so they still work without JavaScript.
- `/room`: the room fullscreen with a small "Back to the site" link and the hint. The home "Step into
  the room" link stays. The "The live room is being built" tag goes.

### 2.6 Fallback, motion, performance (PRD §8; CLAUDE.md Definition of done 3)
- No WebGL (detected before mounting the canvas): the still image stays, with the hotspot buttons
  placed over it at fixed positions (percentages from the registry). They open the same panels.
- Reduced motion: no camera easing (jumps), no parallax, no load zoom, no ambient animation, panels
  appear without sliding.
- 60 fps on a mid-range laptop: no allocations inside `useFrame` (reuse vectors), one shadow-casting
  light, DPR capped at 2, geometry and materials shared where repeated. Rendering pauses when the
  room is scrolled off screen or the tab is hidden; with reduced motion the canvas renders on demand.

### 2.7 Content (ADR 0003)
- New `room` copy in `content/pages.json` (schema in `src/content/schemas.ts`): object labels, the
  hotspot label pattern, the hint, panel "where" lines, "See all" label, subpage backlink text,
  "Back to the site", the fallback note. No room copy hard-coded in components.

### 2.8 Tests
- Vitest: pure helpers (focus param parsing, camera focus offset, still-position lookup, anything else
  non-trivial).
- Playwright (desktop + Pixel 7): hotspots are buttons with names; clicking one opens a panel with the
  right heading; Esc closes it and focus returns to the hotspot; `/?focus=bike` opens Moves on load;
  "See all" reaches the page; a subpage backlink opens the room panel; with WebGL disabled the still
  and the hotspot buttons work; no console errors on `/` and `/room`; subpages load no three.js chunk.

## 3. Out of scope (later phases)
- Time-of-day sky and lighting, the corner time label and toggle, the terminal (phase 3).
- GitHub commit on the monitor, Strava pins and totals, music now playing (phase 4).
- Walk mode, the OG image (phase 5 / later).

## 4. Decisions taken by default (owner can override at stop point 1)
- **D1. No polaroid wall** (PRD Q2 still open). The wall map, bike and shoes take its spot; photos are
  parked in `docs/ideas.md`.
- **D2. The gaming desk sets the mood** (PRD Q3): it opens Projects; nothing opens a "games" panel.
- **D3. Everything from primitives, no `.glb`**, bike and helmet included. If either doesn't read well,
  a Blender model comes later with its own ADR note (ADR 0006).
- **D4. The helmet is decor**, not clickable. Bike, shoes and map are one clickable Moves group.
- **D5. Off-the-clock tiles open room panels** when the room runs (PRD §4.1); project rows on the home
  page keep linking to project pages.
- **D6. The panel is non-modal** (desktop and phone), as in the prototype.

## 5. Done when (phase level)
- All checks in CLAUDE.md pass, and `pnpm test:e2e` passes on desktop and phone.
- The room matches the prototype's look, with the new objects, at 1440 px and 375 px.
- Keyboard-only: every object reachable and openable, panels close with Esc and return focus.
- Works with reduced motion and without WebGL.
- Subpages' first-load JS is unchanged from phase 1 (no three.js), checked in the `pnpm build` output.
- `public/room-preview.png` is re-shot from the new room.

## Build plan

Order: **wp1** (alone, in this checkout) → **wp2 ∥ wp3 ∥ wp4** (worktrees) → **wp5**.

### wp1: Room foundation
Model: opus
Depends on: none
Files: `package.json`, `pnpm-lock.yaml`, `src/room/**` (store, registry, primitives, materials,
Canvas, camera rig, lights, room shell, interaction wrapper, hotspots, fallback, hint, stub object
files), `src/lib/room/**` (pure helpers + tests), `src/content/schemas.ts`, `content/pages.json`,
`src/content/loaders.test.ts`, `src/app/page.tsx`, `src/app/room/page.tsx`,
`src/components/site/home/RoomPreview.tsx`, `src/components/site/RoomStill.tsx`.
Do: §2.1, §2.2 (shell, lights, dust, neon, window), §2.3, §2.6, §2.7 (all room copy, including what
wp4 needs). A registry (`src/room/registry.ts`) lists each clickable object: id, label key, panel,
group position, hotspot anchor, focus zoom, still position (%). `Room.tsx` composes the shell and
imports every object from `src/room/objects/*.tsx`, which wp1 creates as stubs (a placeholder box
at the registry position) so wp2/wp3 only replace file contents. A generic `<Interactive id>` group
handles hover lift, tint, pointer events and the camera focus point. A `panels` prop (record of
React nodes by id) is rendered in a slot that wp4 fills; wp1 renders a minimal heading-only panel.
Done when: home and `/room` show the room with stub objects, hotspots open and close the minimal
panel by mouse and keyboard, the camera eases in and back, parallax, hint, reduced motion, no-WebGL
fallback with buttons over the still, render pauses off screen; subpages ship no three.js (build
output); unit tests for helpers; all checks pass.
Out of scope: real object models, panel content, subpage links, e2e tests.

### wp2: Ported objects
Model: sonnet
Depends on: wp1
Files: `src/room/objects/RecordPlayer.tsx`, `Shelf.tsx`, `Corkboard.tsx`, `Props.tsx` (rug, plant,
beanbag, hoodie, bottle, cables).
Do: port these from `prototype/index.html` into R3F with the wp1 primitives and materials, inside
the registry positions; record spin (still with reduced motion); shelf gets the lanyard and framed
degree.
Done when: they match the prototype at 1440 and 375, hover/click works through `<Interactive>`, no
allocations in `useFrame`, all checks pass.
Out of scope: every other file.

### wp3: New objects
Model: opus
Depends on: wp1
Files: `src/room/objects/GamingDesk.tsx`, `Helmet.tsx`, `MovesCorner.tsx` (bike, shoes, wall map).
Do: §2.2 new objects in the prototype's style: gaming desk with two monitors (static screens via
canvas textures), RGB strip that slowly cycles (still with reduced motion), keyboard, mouse, headset,
gaming chair with a jacket, lamp; the helmet on a wall holder above the desk (white, smoked black
visor); bike leaning on the back wall, running shoes, wall map with pins.
Done when: each reads clearly at 1440 and 375, shadows only where they matter, no allocations in
`useFrame`, 60 fps holds, all checks pass.
Out of scope: every other file.

### wp4: Panels and links
Model: sonnet
Depends on: wp1
Files: `src/room/panels/**`, `src/app/page.tsx` and `src/app/room/page.tsx` (passing panel slots),
`src/components/site/home/OffTheClock.tsx`, `src/components/site/RoomLink.tsx`, the five subpage
routes under `src/app/(site)/` (one backlink line each).
Do: §2.4 and §2.5: the panel (desktop side panel, phone bottom sheet, non-modal, focus in/out, Esc),
the five panel contents from loaders, `?focus=`, off-the-clock tiles opening panels, subpage
backlinks.
Done when: every panel shows its content and "See all", keyboard and focus behaviour as specified,
`?focus=` works on `/` and `/room`, tiles open panels with JS and navigate without it, all checks pass.
Out of scope: anything in `src/room/` outside `panels/`, the 3D objects.

### wp5: Room e2e, preview image, performance check
Model: sonnet
Depends on: wp2, wp3, wp4
Files: `tests/e2e/room.spec.ts`, `public/room-preview.png`, still positions in `src/room/registry.ts`.
Do: §2.8 Playwright tests; re-shoot the still from the new room (room only, 1600×1000, < 400 KB) and
update the fallback hotspot positions; record frame time on the desktop project and the subpage
first-load JS from the build output in the report.
Done when: `pnpm test:e2e` passes on both projects, the still shows the new room, all checks pass.
Out of scope: changing room behaviour (report bugs instead).
