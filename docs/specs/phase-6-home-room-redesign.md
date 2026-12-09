# Phase 6: Home, rides and the room in Signal

Status: done 2026-12-08 (owner OK on the plan, 2026-12-08)
Started: 2026-12-08
PRD: [../prd.md](../prd.md) §3, §4, §5, §6.2, §6.3 (all change; see §7 below) · Design: `DESIGN.md`,
`docs/design/signal/`

## 1. Goal

The owner's review after phase 5. The text site keeps the Signal design system (white, blue field,
high-contrast orange). Four things change:

1. **Home becomes the about page**: one reading column, then a full-width "Step into the room"
   prompt, then short teasers for the other pages.
2. **Moves is about motorcycle rides** (written up by hand, with photos); Strava moves below.
3. **The room is redrawn in Signal** (light, clean, square), with a motorcycle on a road outside,
   no hand-holding dots, and it opens full-screen.
4. **The terminal becomes a small real shell**: a file tree, `cd`, `ls`, `cat`, `open`, tab
   completion and "did you mean".

## 2. Owner decisions (2026-12-08)

| # | Question | Answer |
|---|---|---|
| D1 | Strava | Rides first, Strava below (kept, as a small section) |
| D2 | Music | Owner uses YouTube Music. No official API; the existing Last.fm path stays: scrobble YT Music to Last.fm (Pano Scrobbler on Android, Web Scrobbler on desktop). No code change; a checklist item |
| D3 | Room look | Light Signal room |
| D4 | About link | Goes to the top of home; `/about` redirects to `/`; education gets a short block on home |

## 3. What to build

### 3.1 Navigation, about merge
- Nav order: **About, Projects, Moves, Music, Now**. "About" links to `/` (current when on `/`).
- `/about` permanently redirects to `/` (`next.config.ts` `redirects()`); sitemap drops it.
  `content/about.mdx` stays the source of the about story, read by home.
- The room link in the header goes away on home (the prompt replaces it); subpages keep it.

### 3.2 Home (top to bottom, one column on the dashed grid)
1. **Intro**: name (accent title), role, location, current status line.
2. **About**: the story from `about.mdx`, on the page's one blue field.
3. **Work**: the work rows (role, org, dates, summary), resume link.
4. **Room prompt**: a full-width cell, edge to edge inside the frame. One line ("Step into the
   room") and an arrow. Clicking it **opens the box**: the cell expands to fill the viewport
   (View Transitions API, CSS only; instant swap without it or with reduced motion), and the
   full-screen room (§3.6) loads. The URL becomes `/room`, so Back returns to home.
5. **Teasers**, short, each linking to its page: Projects (the 3 featured, as hover rows,
   §3.3), Off the clock (latest ride and the record on repeat or now playing), Education (degree,
   school, years).
6. **Footer** with contact links (§3.4).

Text is left-aligned to one grid line throughout ("nothing is getting justified" in review:
the old two-column split left ragged edges). Phone: the same order, one column.

### 3.3 Projects hover preview
- On `/projects` and the home teaser: hovering a project row shows a preview box (about 320×200,
  `--radius-sm`, hairline border) holding that project's cover screenshot, centred on the cursor,
  following with a short lag. Moving to another row slides the next image into the box; leaving
  the list scales it out.
- Built in-house (a `requestAnimationFrame` loop on `transform`), **no gsap**: the reference
  (obsidianui hover-img) needs gsap, which is not in the stack. It must match gsap's feel: the
  follow behaves like `quickTo` with 0.4 s `power3.out` (frame-rate-independent easing toward the
  latest cursor point), scale 0→1 in 0.4 s and 1→0 in 0.3 s with `power2.out`, the image strip
  slides by one image per row in 0.4 s. Owner: if it is not as smooth as gsap, install gsap
  instead (approved, 2026-12-08).
- Off for touch and below 768 px; with reduced motion the box appears without following lag or
  scale. Keyboard focus on a row does not show it (decoration only; the row text says everything).
- Projects get a `cover` field (path in `public/projects/<slug>/`); a Signal placeholder cover
  until the owner adds screenshots.

### 3.4 Footer contact links
- Links: Email, GitHub, LinkedIn, X, resume (no Instagram: owner, 2026-12-08). Each shows only when real
  (not `#`), as today. Icons from lucide where it has them; text labels always.
- `content/site.json` `links` gains `email`; the owner's URLs are filled in (GitHub, LinkedIn, X,
  email).

### 3.5 Moves: rides first
- New collection `content/rides/*.mdx`: `title`, `date`, `from`, `to`, `places` (list),
  `distanceKm`, `duration` (minutes), `avgSpeedKmh` (optional; worked out from distance and time
  when missing), `bike` (default "Triumph Speed 400"), `photos` (paths in `public/rides/<slug>/`
  with alt text), `cover`, and a short write-up in the body. Validated with Zod like projects.
- `/moves`: ride list, newest first: cover photo, title, from → to, date, distance, time,
  average speed. Year totals for rides (count, km) as stat cells on the blue field.
- `/moves/[slug]`: the write-up, the numbers, places, and a photo grid (next/image, lazy).
- Below the rides: the existing Strava section (latest, totals, recent), smaller, under its own
  heading; hidden entirely without Strava data, as now.
- Two placeholder rides (marked `placeholder: true`) until the owner writes real ones.
- Room: the motorcycle opens the Moves panel, showing the latest rides.

### 3.6 The room, full-screen
- `/room` (and the expanded home prompt) is the whole viewport: no site header, no frame lines.
  Top right: **"Back to the page"** (to `/`), with the clock, light toggle and terminal buttons
  in the same corner group. Esc closes a panel or the terminal first; it does not leave the room.
- **No hotspot dots or hint line.** Objects still lift and show the pointer cursor on hover, and
  every clickable object keeps a real `<button>` (CLAUDE.md accessibility rule): the buttons are
  visually hidden and appear only on keyboard focus, with the object's name.
- Overlay controls (clock, light, terminal, back, panel, terminal window) become **square-ish**:
  `--radius-sm` (4–6 px), hairline borders, Signal type; no pills. Panels keep their bottom sheet
  on phones.
- Without WebGL: the still image full-screen with its labelled buttons, as now.

### 3.7 The room, redrawn in Signal
Light room: off-white walls and floor, ink and blue objects, one orange accent per view, flat
shading with soft contact shadows, square edges (small bevels only). Time of day still applies: day
is bright and neutral, night dims to ink with the lamp and monitors as light sources.

| Object | Change |
|---|---|
| Room shell | Off-white, clean; wall map, window kept |
| Dust, neon "hello, world" sign | Removed |
| Helmet | Removed from the wall; a **new helmet** (clean full-face, matte, smoked visor) sits on the motorcycle's seat or mirror |
| Bicycle | Replaced by a **motorcycle**: a modern-classic roadster in the spirit of the owner's Triumph Speed 400 (round headlamp, teardrop tank, single seat, upswept exhaust), **no logos or brand marks**. It stands on a **one-lane road** modelled beside the room, outside the wall. Opens Moves |
| Running shoes | Kept small, inside |
| Record player | Kept (owner: "let the music player be"), restyled |
| Shelf | The camera moves from the top into a shelf cube; a **brick-built F1 car** (generic studs, no brand) on top |
| Desk | Kept; keyboard RGB toned down to one soft colour; monitors, chair restyled |
| Corkboard | Kept (Now), restyled |

All models stay procedural (code, three.js primitives, extrude and lathe), no downloaded assets:
no licences to track, and one consistent style. Still keep 60 fps (no new per-frame allocations,
shadows only where they matter). Regenerate `public/room-preview.png` (fallback and OG image).
The owner will name more prop changes later; this phase does only the list above.

### 3.8 The terminal, a small shell
- **Look**: square window (`--radius-sm`), the room behind it blurred (`backdrop-filter: blur`) and
  dimmed while it is open.
- **File tree** (virtual, read-only, built from content):
  ```
  ~/
  ├─ about.md            the about story
  ├─ work.md             the work rows
  ├─ education.md
  ├─ contact.md          the real links
  ├─ resume.pdf          (open → the resume)
  ├─ projects/<slug>.md  one per project
  ├─ moves/rides/<slug>.md, moves/strava.txt (when Strava has data)
  ├─ music/now-playing.txt (when live), music/on-repeat.md
  └─ now.md
  ```
- **Commands**: `ls [-l] [-a] [path]`, `cd [path]` (`..`, `~`, `-`, absolute and relative),
  `pwd`, `cat <file>`, `open <path>` (and `xdg-open`): a folder or file opens its room panel or
  page, `tree [path]`, `echo`, `clear` (and Ctrl+L), `history`, `whoami`, `date` (Hyderabad
  time), `uname -a`, `man <cmd>` / `help`, `git log`, `play`, `exit`. Familiar mistakes answer
  like a shell (`cd` into a file: "Not a directory"; `cat` a folder: "Is a directory"). A few
  easter eggs (`sudo`, `rm -rf /`) answer politely and do nothing.
- **The prompt shows the path**: `guest@room:~/projects$`.
- **Tab completion** for commands and paths (one match fills, several list); **"did you mean"**
  for unknown commands and paths (edit distance ≤ 2), offered, not auto-run.
- Up and Down for history (exists). All text in content (`content/terminal.json`, moved out of
  `pages.json`).
- Pure logic (path resolution, the tree, parsing, completion, suggestion) in `src/lib/terminal/`
  with Vitest tests.

### 3.9 Also done
- `/now` got a little more colour (its status on the blue field, an orange pulse): the owner's
  review said "Now the page is fine. Gotta add a little bit more color."

## 4. Out of scope
- Other prop changes the owner will list later.
- A new music service (D2: Last.fm stays).
- Route maps for rides (no GPS data); photos only.
- Removing Strava code (D1 keeps it).

## 5. Done when
- Nav order and `/about` redirect; home in the order of §3.2 with the expanding room prompt.
- Hover preview on project rows (desktop), off on touch and with reduced motion.
- Footer shows real contact links only.
- `/moves` lists rides with numbers and photos, `/moves/[slug]` works, Strava below when present.
- `/room` full-screen with the back button; no dots; keyboard buttons on focus; square overlays.
- Room in the light Signal look with the listed object changes, 60 fps, new still image.
- Terminal: the commands, paths, completion and suggestions above, square and blurred backdrop.
- Checks and e2e pass at 375 px and desktop, by keyboard, with reduced motion, without WebGL.

## 6. Owner content needed
- Rides: write-ups, numbers, photos (any number; start with 2–3).
- Project cover screenshots.
- Motorcycle colour (default: a muted blue to sit with the palette; say if yours is different).
- YT Music: set up Last.fm and a scrobbler (D2).

## 7. PRD changes (approved by the owner in chat, 2026-12-08)
§3 site map (About merged into home, `/moves/[slug]` added), §4 home layout, §5.1 objects (motorcycle,
road, helmet, F1 car; dust and neon removed; no hotspot dots), §5 look (light Signal room), §5.3
terminal (file tree), §6.3 Moves (rides first, Strava below). Update `docs/prd.md` when the phase
closes.

## Build plan

See below; awaiting the owner's go-ahead (stop point 1).

### wp1: Foundation (content, schema, nav, redirect)
Model: sonnet · Depends on: none
Files: `content/**` (site.json links, rides/, projects cover field, terminal.json moved out of
pages.json, new copy for home and moves), `src/content/**`, `src/app/(site)/about/` (removed),
`next.config.ts` (redirect), `src/app/sitemap.ts`, `src/components/site/SubpageShell.tsx` (nav
order), placeholder covers in `public/projects/`, `public/rides/`, and a stub `src/room/RoomPrompt.tsx`
(a plain link to `/room` with the agreed props) so wp2 and wp4 can run in parallel.
Done when: loaders and Zod schemas for rides and the new fields have tests; `/about` redirects;
nav order is right; all checks pass; nothing else changes visibly.

### wp2: Home, footer, projects hover
Model: sonnet · Depends on: wp1, and the `RoomPrompt` stub from wp4's interface (below)
Files: `src/app/page.tsx`, `src/components/site/home/**`, `src/components/site/SiteFooter.tsx`,
`src/components/site/SiteHeader.tsx`, `src/components/site/ProjectGrid.tsx`, new
`src/components/site/HoverPreview.tsx` (+ test), `tests/e2e/site.spec.ts`.
Done when: §3.2–3.4, e2e updated, phone and keyboard work.

### wp3: Moves rides
Model: sonnet · Depends on: wp1
Files: `src/app/(site)/moves/**`, new `src/components/rides/**`, `src/components/site/MovesLive.tsx`,
`src/components/site/MovesEmpty.tsx`, `src/room/panels/panels.tsx`, `src/lib/rides/**` (+ tests).
Done when: §3.5, e2e for `/moves` and a ride page.

### wp4: Room shell, full-screen and overlays
Model: opus · Depends on: wp1
Files: `src/app/room/**`, `src/room/LiveRoom.tsx`, `src/room/Shell.tsx`, `src/room/RoomCorner.tsx`,
`src/room/Hotspots.tsx`, `src/room/HotspotProjector.tsx`, `src/room/Hint.tsx` (removed),
`src/room/panels/Panel.tsx`, new `src/room/RoomPrompt.tsx` (the expanding prompt wp2 places),
`tests/e2e/room.spec.ts`, `tests/e2e/live-room.spec.ts`.
Interface agreed up front: `RoomPrompt({ label, ...room props })`, a client component, full width.
Done when: §3.6; e2e for full-screen, back, Esc order, focus-visible buttons, no WebGL.

### wp5: Room models and light palette
Model: opus · Depends on: wp4 (so the shell is settled; can start in parallel if no file overlaps)
Files: `src/room/objects/**`, `src/room/materials.ts`, `src/room/geometries.ts`, `src/room/Lights.tsx`,
`src/room/Room.tsx`, `src/room/Dust.tsx` (removed), `src/room/registry.ts`, `src/lib/room/**`,
`public/room-preview.png`.
Done when: §3.7, 60 fps measured, new still.

### wp6: Terminal shell
Model: opus · Depends on: wp1 (`content/terminal.json`)
Files: `src/lib/terminal/**`, `src/room/terminal/**`, `content/terminal.json` (after wp1 creates it).
Done when: §3.8 with unit tests for every command and the path logic; terminal e2e tests in a new
`tests/e2e/terminal.spec.ts` (the orchestrator removes the old terminal block from
`live-room.spec.ts` when merging).

Order: wp1 alone → wp2, wp3, wp4, wp6 in parallel worktrees → wp5 → review → docs.
