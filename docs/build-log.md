# Build log

One entry per phase: dates, rough active time, what shipped, what was learned. The summary table
lives in [CLAUDE.md](../CLAUDE.md#phases); this file has the detail. Newest phase at the bottom.

How to fill it in:
- **Time taken** is active working time (sessions spent on it), roughly, in hours. Note calendar span
  separately if it was spread out.
- **Lessons** are things that would make the next phase faster or safer: about the code, the tools,
  or the agent workflow. The build-feature skill appends here.

---

## Phase 0: Planning

- Started: 2026-12-07
- Finished: 2026-12-07
- Time taken: ~3 h (one session)
- Shipped:
  - `prototype/index.html`: one-file Three.js room with text column, hotspots, glass panels,
    click-to-focus camera, phone bottom sheet
  - PRD, architecture, ADRs 0001–0010, CLAUDE.md, build log, ideas
  - Agents (`implementer`, `reviewer`) and the `build-feature` skill made project-agnostic; reusable
    kit in `docs/templates/claude-kit/`
- Decisions: see ADRs 0001–0010 (Next.js, self-host on Oracle ARM, content in files, SQLite, refresh
  on request, R3F, SVG routes, curated music, keep prototype, Cloudflare Tunnel)
- Lessons:
  - Prototyping the room in one static file first was quick and settled the direction before any
    stack decisions.

---

## Phase 1: Foundation

- Started: 2026-12-07
- Finished: 2026-12-07 (code); staging deploy is run by the owner (spec D3)
- Time taken: ~5 h (one long session, including the Claude Design pass and the UI refinement)
- Shipped:
  - wp1 scaffold and design foundation (Sonnet): Next.js 16, Tailwind 4 tokens, fonts, shared UI
  - wp2 content layer (Sonnet, worktree): content files, Zod loaders, `<Mdx>` renderer
  - wp4 Docker and deploy docs (Sonnet, worktree): multi-stage `node:26-slim` image, compose file,
    staging guide, README
  - Claude Design pass on the subpages (owner), exported to `docs/design/claude-design/`
  - wp3 pages and site chrome (Opus, main checkout): Projects, project detail, Moves, Music, Now,
    About, room still, 404, health route, sitemap, robots; page copy in `content/pages.json`
  - UI refinement (orchestrator, impeccable + frontend-design): PRODUCT.md; shadcn/ui Button, Badge,
    Sheet, Separator restyled to the tokens (ADR 0011); phone menu on Radix Dialog; eyebrow kickers
    removed; glass only for overlays; lucide icons; themed browser surfaces; one title entrance
  - wp5 (orchestrator): Playwright e2e on desktop and Pixel 7; real room preview from the prototype
  - Checks: 26 unit tests, 13 e2e tests, build, typecheck, lint, format
- Lessons:
  - Windows + worktrees: set `core.longpaths true`, and remove worktree folders with
    `rd /s /q "\\?\<path>"`; pnpm's `node_modules` paths are too long for normal deletes.
  - Force LF in `.gitattributes`, or worktrees check files out as CRLF and Prettier fails there.
  - Node 25+ doesn't bundle corepack: install pnpm in the Dockerfile with `npm i -g pnpm@<version>`.
  - TypeScript 7 breaks typescript-eslint (used by eslint-config-next): stay on 6.x for now.
  - Next 16 writes an `AGENTS.md` on every dev/build run: gitignored, its rule copied into CLAUDE.md.
  - ESLint must ignore `.claude/**`, or a lint run in the main checkout walks into agent worktrees.
  - A design tool pass (Claude Design) before the pages package paid off: the implementer matched an
    agreed layout instead of inventing one, and the refinement only had to tighten it.
  - The shadcn CLI read the custom `utils` alias (`@/lib/cn`) as a package and installed an unrelated
    `cn` package, and skipped the real deps: always check `package.json` after `shadcn add`.
  - Scripts that import Playwright from the scratchpad must `require` it by absolute path; ESM ignores
    `NODE_PATH`.
  - Opus for the design-heavy package (wp3) was worth it: it caught a backdrop-filter stacking bug from
    its own screenshots.

---

## Phase 2: The room

- Started: 2026-12-07
- Finished: 2026-12-07
- Time taken: ~4 h (same day as phase 1; agents ran in parallel worktrees, with one pause for the
  5-hour usage limit)
- Shipped:
  - wp1 room foundation (Opus, main checkout): R3F canvas loaded with `next/dynamic` (ssr: false)
    only on `/` and `/room`, Zustand store, registry, camera rig with focus zoom and panel-aware
    framing, lights, shell, dust, hotspot buttons projected onto objects, no-WebGL still fallback
  - wp2 ported objects (Sonnet, worktree): record player, shelf (lanyard, degree), corkboard, props
  - wp3 new objects (Opus, worktree): gaming desk with two canvas-drawn monitors and RGB strip, helmet
    on its wall holder, bike + shoes + route map corner
  - wp4 panels and links (Sonnet, worktree): glass panel (side panel / bottom sheet), server-built
    panel contents, `?focus=` deep links, off-the-clock tiles open panels, "In the room" backlinks
  - wp5 (Sonnet): 25 room e2e tests per project, the still re-shot from the new room (138 KB), still
    hotspot positions
  - Review fixes (orchestrator): error boundary + context-lost fallback, no per-frame allocations,
    hidden hotspots leave the Tab order, focus return for `?focus=` panels, panel heading, shadows
  - Checks: 79 unit tests, 49 e2e (desktop + Pixel 7), typecheck, lint, format
- Numbers (headless SwiftShader, not a real GPU): ~145 ms per frame at 1440×900, so real-hardware
  60 fps is still unverified. First-load JS: subpages 204 KB gzip, `/` 219 KB; the three.js chunk
  (247 KB gzip) loads only where the room mounts and WebGL works.
- Known gaps: on a phone without WebGL the cover-cropped still shows ~38% of its width, so only two
  fallback hotspots are tappable (the pages still reach everything by text).
- Lessons:
  - Give agents a free port each (3102, 3103, 3105…) and say so in the brief: the owner's dev server
    holds 3000, and two Next servers sharing `.next` break each other.
  - The reviewer caught three real per-frame costs (an object literal in `useFrame`, a Float32Array
    cache that never matched float64 values, a missing error boundary) that tests and screenshots
    could not show. Keep the review step even when everything looks right.
  - The browser pane can show a stale paint of the still after the canvas fades in; check the DOM
    (opacity, canvas present) before calling it a bug.
  - Writing the next phases' specs while agents build the current one kept the orchestrator busy and
    made later briefs quicker.


## Phase 2.5: Design refresh

- Started: 2026-12-07
- Finished: 2026-12-08
- Time taken: ~5 h (agents in worktrees; one pause for the 5-hour usage limit)
- Why: the owner asked for the dashed-box layout they liked on a reference site, built with the
  Signal design system they made in Claude Design (ADR 0012). The 3D room did not change.
- Shipped:
  - wp1 foundation (Opus, main checkout): Signal tokens (paper, ink, blue field, orange signal),
    Bricolage Grotesque + JetBrains Mono through `next/font`, type scale and motion utilities, the
    dashed grid primitives (`Frame`, `Section`, `Cells`, `Cell`, `Field`), restyled Button, Badge and
    Sheet, the ink footer with the decorative wordmark
  - wp2 home (Sonnet, worktree): header across the top, the text column as dashed cells, About as
    the blue field, the sticky room box with a caption, off-the-clock tiles
  - wp3 subpages (Sonnet, worktree): page headers on the index grid, WorkList, Prose, Rows,
    Timeline, ArtTiles, Moves stat cells, a blue field on project, Moves, About and 404
  - wp4 cleanup (orchestrator): Card removed, focus ring in the base layer, an e2e test for the frame
    and "at most one field"
  - Review fixes (orchestrator): AA text on the field (full on-field colour, softer glow), no
    section number on phone headers, punctuation kept with the risen word for screen readers,
    labelled nav and stack tags, placeholder rows with no link, unused components removed
  - Docs: `DESIGN.md`, `PRODUCT.md` brand commitments, PRD §7, the Signal reference copy in
    `docs/design/signal/`
  - Checks: 80 unit tests, 50 e2e (desktop + Pixel 7), typecheck, lint, format
- Known gaps: placeholder content (links, email, resume) leaves the footer link row empty; the ink
  theme's greys are warm while the room's glass is cool, which reads fine but was not tuned.
- Lessons:
  - Contrast on a gradient has to be checked at the brightest point of the gradient, not on the flat
    colour: the reviewer caught secondary text that passed on `--field` and failed over the glow.
  - Low disk space (under 1 GB) stops worktrees and `next build`. Remove merged worktrees as soon as
    they are merged (`rd /s /q "\?\<path>"`, then `git worktree prune`).
  - A cold dev server can take more than 5 s to compile a page the first time; give e2e navigation
    checks a longer timeout instead of retrying.

## Phase 3: Live room

- Started: 2026-12-07
- Finished: 2026-12-08
- Time taken: ~3 h (wp1 and wp2 in parallel worktrees while the design refresh was built)
- Shipped:
  - wp1 time of day (Opus, worktree): four looks for the Hyderabad clock with 40-minute blends
    (`src/lib/room/time-of-day.ts`), lights that ease to the look and stop once settled, a window sky
    redrawn only when the look changes, the corner clock ("12:24 am in Hyderabad") and the light toggle
    (auto → morning → day → evening → night)
  - wp2 terminal (Opus, worktree): pure commands, completion, history and suggestions in
    `src/lib/terminal/`; a Radix dialog with a polite log; `terminalData()` built on the server from
    content
  - wp3 wiring (orchestrator): the corner button, the `/` key and the desk's left monitor open the
    terminal on `/` and `/room`; restyled to Signal ink (JetBrains Mono, orange prompt, caret and
    focus border, radius-xl)
  - Review fixes: monitor hover no longer lifts the desk, `/` with nothing focused returns focus to
    the corner button, the terminal store resets when the page goes, the monitor click falls back to
    Projects where there is no terminal
  - Checks: 198 unit tests, 67 e2e (desktop + Pixel 7), typecheck, lint, format
- Known gaps: glowing materials don't change with the look (parked); the four looks were viewed in
  headless software GL, not on a real GPU.
- Lessons:
  - Building the next phase's packages on branches while the current phase is still in review saved
    time, but the merge then pulls in whatever the base changed (here: the design refresh's tokens).
    Grep the merged code for tokens that no longer exist (`text-danger`, `decoration-underline`):
    Tailwind does not fail on unknown classes, so typecheck and lint stay green.
  - A server-rendered button can be visible before React attaches its handler. In e2e, wait for
    something that only renders after hydration (the clock) before clicking.
  - Run the full e2e suite with `--workers=1` against the dev server: two workers plus software GL
    make navigation checks time out.

## Phase 4: Live data

- Started: 2026-12-07
- Finished: 2026-12-08
- Time taken: ~4 h (wp1 server work during phase 3; wp2–wp4 in three parallel worktrees)
- Shipped:
  - wp1 foundation (Opus, worktree + orchestrator): optional env with Zod, SQLite (`node:sqlite`)
    cache and Strava token, `cached()` stale-while-revalidate with single-flight, failure backoff and
    build-time fallbacks, pure helpers (polyline decode, 500 m trim, projection, totals, formatting),
    `liveData()` / `roomLive()` and a room store for canvas objects, `revalidate = 60` (ADR 0013)
  - wp2 GitHub (Sonnet, worktree): public push events, commit lookups when the payload has none, the
    desk's left monitor, `LatestCommit`
  - wp3 Strava (Opus, worktree): token rotation, Everyone-only activities, totals, trimmed and
    projected routes, `/moves` components, the wall map and bike tag
  - wp4 music (Sonnet, worktree): Last.fm recent track, `NowPlaying`, the record player card
  - wp5 wiring (orchestrator): home, `/room`, `/moves`, `/music`, panels and the terminal (`git log`,
    `stats`, `play`); fallback e2e; component tests with fixture data
  - Review fixes: `cache: 'no-store'` removed (it made Next abandon regeneration and log the URL, with
    the Last.fm key), 8 s request limit, 5-minute rest after failures, Strava scope `activity:read`,
    pages of 200, token-save failure logged, credit at the end of `stats`
  - Checks: 333 unit tests, 71 e2e (desktop + Pixel 7), typecheck, lint, format, production build
- Verified with a seeded local cache and fake credentials: `/moves`, the panels and all four room
  objects render live data; in a production build a stale page regenerates (`STALE` then `HIT`) with
  no static-to-dynamic error and no secret in the logs. Real API responses are untested until the
  owner adds credentials.
- Lessons:
  - Test the production path the way it will run: my first regeneration check used a fresh cache, so
    no fetch ran and the `no-store` bug stayed hidden. The reviewer found it by reading Next's source;
    a stale-cache run confirmed it.
  - Worktree agents can start from an old commit. All three noticed and fast-forwarded onto the
    feature branch; say in the brief which commit the work must sit on.
  - Put shared copy (content JSON, schema) in before parallel packages start, so no two packages
    edit the same file.

## Phase 5: Launch preparation

- Started: 2026-12-08
- Finished: 2026-12-08 (the parts that need no owner; launch itself waits on
  [launch-checklist.md](launch-checklist.md))
- Time taken: ~3 h (one session plus the reviewer; no work packages)
- Shipped:
  - Open Graph images (1200×630, Satori): the site's, and one per project; Open Graph and large
    Twitter card metadata, each page's own description
  - `NOINDEX=1` for staging: robots.txt disallows all and the proxy (`src/proxy.ts`) sends
    `X-Robots-Tag` at runtime; the meta robots tag is baked at build
  - Security headers in production: same-origin CSP (`frame-ancestors 'none'`), Referrer-Policy,
    nosniff, Permissions-Policy (camera, microphone, geolocation off)
  - Tap targets ≥ 44 px on phones: room hotspots, corner pills, close buttons, logo
  - `deploy/production.md` (Oracle VM: settings, build, tunnel, updates, rollback, SQLite backups)
    and `docs/launch-checklist.md` (owner tasks, Strava privacy questions)
  - Proposal, not merged: `proposal/site-url-build-arg` passes `SITE_URL` and `NOINDEX` into the
    Docker build so share URLs are absolute (deploy change, needs the owner's OK)
  - Review fixes: per-page `og:description`, proxy matcher escape, OG title full stop on wrap,
    unknown-slug share image 404, backup command (VACUUM INTO needs an empty target), buildx in the
    install line, e2e for share images and robots.txt
  - Checks: 333 unit tests, 75 e2e (desktop + Pixel 7) against the production build with the CSP
    on, typecheck, lint, format
- Numbers (production build, `next start`, this laptop, Playwright Chromium):
  - FCP and LCP, warm: 80–230 ms on every page, desktop and Pixel 7 (the first page in a fresh
    browser: ~1.1–1.9 s, browser start-up included). Text visible under 1 s: met.
  - CLS: 0 on subpages, ≤ 0.007 on `/` and `/room`.
  - First-load JS (gzip): subpages ~203 KB, `/` and `/room` ~221 KB before the room; the room's
    three.js chunk loads after (~450 KB transferred on `/`). Subpages ship no three.js.
  - Room frame time over 5 s on `/room` (GTX 1650, ANGLE D3D11): 16.6 ms mean, 16.6 ms median,
    18.0 ms at p95, 27.4 ms worst: 60 fps.
  - Phone pass, 375×812 and Pixel 7, all pages and the 404: no horizontal scroll; panel sheet,
    terminal (with whoami) and menu work.
- Not checked: real link previews (need a public URL), Safari and Firefox under the CSP, the deploy
  and backup steps on a real ARM VM, a real phone.
- Lessons:
  - Next bakes metadata into prerendered pages: anything read from the environment in
    `generateMetadata` (SITE_URL, NOINDEX) is fixed at build. Runtime switches belong in the proxy,
    route handlers or `revalidate` pages.
  - Run e2e against the production build when a change only exists in production (headers): the
    dev server sends none, so a dev run proves nothing.
  - Check escapes in strings that become regexes: `'\.'` in JavaScript is just `.`.

## Phase 6: Home, rides and the room in Signal

- Started: 2026-12-08
- Finished: 2026-12-08
- Time taken: ~3.5 h (wp1 alone, then wp2, wp3, wp4 and wp6 in four parallel worktrees, then wp5;
  one pause for a usage limit)
- Why: the owner's review after phase 5. Home felt ragged (text left, room right), Moves was about
  Strava he barely uses, the room did not match the Signal system, and the terminal felt
  hand-holdy. Owner decisions and scope: [spec](specs/phase-6-home-room-redesign.md).
- Shipped:
  - wp1 foundation (Sonnet): rides collection and loaders, project covers, footer links (owner's
    GitHub, LinkedIn, X, email), terminal copy in its own file, nav About · Projects · Moves · Music ·
    Now, `/about` → `/` redirect
  - wp2 home (Sonnet): home as the about page in one column, the room prompt, teasers, footer icons;
    the project hover preview with an in-house tween that matches gsap `quickTo` (ADR 0014); more
    colour on `/now`
  - wp3 Moves (Sonnet): rides first (year totals, list, `/moves/[slug]` with stats, places, photos),
    Strava below only with data, the motorcycle panel lists rides
  - wp4 room shell (Opus): full-screen `/room` with "Back to the page", the prompt that grows into
    the room (React `<ViewTransition>`, ADR 0015), no dots or hint (keyboard-only buttons on
    `:focus-visible`), square overlays
  - wp5 room models (Opus): the light Signal palette, a motorcycle (Speed 400 spirit, no marks) on
    a one-lane road outside, a new helmet on its seat, a brick-built F1 car on the shelf and the
    camera inside it, one-colour keyboard; dust, neon sign, wall helmet and RGB strip removed; a new
    daytime still (74 KB)
  - wp6 terminal (Opus): a read-only shell over a virtual file tree built from content (`ls`, `cd`,
    `pwd`, `cat`, `open`, `tree`, `echo`, `history`, `date`, `uname`, `man`, `git log`, `play`),
    path completion, "did you mean", chaining, easter eggs; square window, blurred room behind
  - Integration and review fixes: Tab completion kept focus in the input (Radix's focus trap had
    looped it to the close button), one prompt marker on home, placeholder rides labelled on the
    page and kept out of the sitemap and terminal, legacy teal and glass tokens removed, a 4 px
    `--r-xs` radius for room controls, dead copy and the About timeline removed, ride stat labels,
    thin motorcycle parts cast no shadows, home sections split into components
  - Docs: PRD (site map, home, objects, terminal, Moves), DESIGN.md, architecture, ADRs 0014 and
    0015, launch checklist (rides, covers, YouTube Music via a scrobbler to Last.fm)
  - Checks: 425 unit tests, 99 e2e (desktop + Pixel 7) against the production build, typecheck,
    lint, format
- Numbers: room frame time 16.7 ms mean, 16.8 ms p95 on the GTX 1650 (light room, dpr 1 and 2);
  home no longer loads three.js until the visitor opens the room.
- Not checked: the room on a real phone and notched screens, screen-reader announcements of the
  focus-only hotspot buttons, Safari's view transition.
- Lessons:
  - A late, wide review is cheaper with one fix package than with many small ones: 14 findings went to
    one Sonnet agent in this checkout while the orchestrator wrote docs in other files.
  - Test focus, not just values: the Tab-completion e2e checked the input's text and missed that
    focus had jumped to the close button. A hand check in the browser caught it.
  - On a nearly full disk, run the last big package in the main checkout; each worktree with
    `node_modules` costs 250–750 MB here.
  - Name shared look recipes in code (`ROOM_CONTROL`) so parallel packages import one source instead of
    copying class strings.

## Room props (after phase 6)

- Date: 2026-12-08 · Time taken: ~45 min (one Opus implementer in this checkout, then checks)
- The owner's prop list: a brick-built Death Star beside the brick F1 car on the shelf top, a retro
  rangefinder camera (X100 spirit), real-looking books (standing, leaning, a lying stack), a lightly
  scrambled 3×3 puzzle cube, and riding gloves on the motorcycle. Shapes only, no brand marks. New
  still re-shot (74 KB). Shelf props live in `src/room/objects/shelf/`.
- Checks: 425 unit tests, 99 e2e on the production build; room 16.6 ms mean frame time.
- Note: ink gloves on the ink seat read only up close; a lighter accent panel would help if the owner
  wants them more visible.

## Phase 7: Smooth room, dark mode, home and footer

- Started: 2026-12-08
- Finished: 2026-12-09
- Time taken: ~3 h (wp1 alone, then wp2–wp5 in parallel in this one checkout, no worktrees: the
  disk had under 2 GB free)
- Why: the owner's review after phase 6. "Step into the room" felt like a page load; the nav jumped
  between home and the other pages; and a list of site changes. Spec:
  [phase-7-smooth-room.md](specs/phase-7-smooth-room.md).
- Shipped:
  - wp1 foundation (Sonnet): home moved into the `(site)` group so one header persists, `ABC.` brand,
    a sliding nav pill, "Step into my room" and a theme toggle on every page; dark mode (`html.dark`,
    no-flash inline script, crossfade); eggshell paper; longer, thicker dashed rules drawn as
    gradients; visible grain on the blue field; gsap added (ADR 0016)
  - wp2 room stage (Opus): the room as an overlay of the site layout (ADR 0017). A gsap FLIP zooms the
    room photo from the prompt or the nav button to full screen (0.9 s) and back into the same spot
    (0.8 s); the canvas mounts after the zoom; `/room` via pushState, Back and Forward animate; a
    direct `/room` load is home with the room open; the prompt is now a photo of the room
  - wp3 room scene (Sonnet): a 16% smaller room with furniture moved in, a road from wall to wall that
    stays behind the front edge, "Back to the page" alone at the top right and the clock, light and
    terminal at the top left
  - wp4 home (Sonnet): a career timeline in the About field (college, internship, current role, dashed
    to "What's next?"), plain "Get in touch" and "Resume" links, Selected projects and Off the clock
    (rides, albums) side by side; Work and Education sections removed
  - wp5 pages (Sonnet): the image footer (static orange and blue glow on black with grain, "Say
    hello." with the per-letter hover, links in a column, back to top), titles that fill from grey to
    ink, the gsap hover preview on `/projects` only, orange titles and blue arrows on hover without
    movement, a Bayer dither in the side gutters, plain partitions instead of "In the room" links,
    no ride totals on Moves
  - Review fixes (Opus reviewer, then one Sonnet agent): a broken © glyph, the Projects title fill,
    one theme-toggle button so focus survives a toggle, the dither paused under the room and given
    larger cells on wide gutters with no per-frame allocations, a guard against a double
    `history.back()`, the brand's accessible name starting with "ABC", the timeline's decorative line
    out of the list, dead code and copy keys removed, the `dark:` variant kept out of the light room,
    the theme following system changes until chosen, gsap loaded on demand on `/projects` (with the
    first hover replayed once it loads)
  - Docs: ADRs 0016 and 0017 (superseding 0014 and 0015), CLAUDE.md, PRD, DESIGN.md, architecture
- Numbers: zoom frames 16.7 ms p50 and p95 in headless Chrome on the GTX 1650 at 1440, 1920 and
  2560 px (open and close, dither running); 109 e2e pass (1 skipped), 446 unit tests. The
  canvas compiles after the zoom while the photo shows (a ~1 s pause on a cold first open, never
  mid-motion).
- Not checked: a real phone (iOS scroll lock, notch), Firefox and Safari clip-path interpolation,
  screen-reader output for the timeline and the room heading focus, a mid-range laptop at 2560 px.
- Lessons:
  - With no disk for worktrees, parallel agents can share one checkout if each owns its files, runs
    only typecheck, lint and unit tests, and the orchestrator commits. Four packages ran this way with
    no clobbered edits.
  - Agents that cannot see the browser miss visual bugs: a font without a no-break space glyph, a
    pill offset twice by Tailwind's `translate` and an inline transform. Look at every package in the
    browser before the review.
  - Commit test and asset changes before the review: the reviewer checks the committed branch, and an
    uncommitted still and spec showed up as a failing branch.
- Follow-ups (2026-12-09):
  - Home order: About on the blue field, the "Step into my room" card under it, then the path as a
    full-width timeline. The nav room button on home zooms from the card too.
  - Albums are plain rows; project descriptions and stacks are darker; the next-project title no
    longer slides on hover.
  - Footer: "Say hello." on one line, sized to the width; email gets the arrow; back to top is blue.
  - The room has a hint line ("Look around, and try clicking things."), and the still-to-3D
    crossfade is 500 ms instead of 1200 ms.
  - Home fits name, About and the room card on one 1920×1080 screen: no status pill, one About
    paragraph, a tighter field. The card is a square row of the dashed grid with the round row
    arrow. Path is home's second blue field.
  - Footer back to the two-line "Say hello." (a little bigger), with "hello" in ten languages
    playing once before it the first time it is seen (`HelloLine`, copy in `pages.json`).
  - The dither came back quieter: more dots, a bit faster, at about a third opacity.
  - On desktop the first screen (name, an orange About field, the room card) fills 1920×1080 and
    Path starts below the fold. (The orange About was tried and dropped: too loud. About is blue
    again, taller; the card gave up the space; dots at a fifth opacity; footer links centred.) Footer greetings are quicker, its links bigger; the tab icon is
    "ABC.".
  - Desktop builds the room ahead of time (ADR 0018): live 3D 1.3 s after the click instead of
    2.3 s on the GTX 1650, no 1.1 s freeze. The room stays hidden under the photo during the zoom,
    or the zoom stutters.
  - Live music moved from Last.fm (API keys now need a paid plan) to ListenBrainz (ADR 0019): public
    `playing-now` and `listens` by username, no key. Setup guide: `docs/music-setup.md`.
  - Home's first screen is two halves: name, role, place and about on paper on the left, the room
    still large on the right (it zooms from that picture). Path moved off the blue field onto
    paper. The frame widened from 1280 to 1440 px. Off the clock: "Music" shows what is playing,
    else the albums.
  - Then back to rows: name, role, place and about as one paper block (contact underlined blue,
    resume orange), the room as a small card on the footer's grainy gradient (it should invite,
    not outshine the content), and Path back on the blue field with a softer grain.
  - Album covers (ADR 0020): the albums on /music are the most played from ListenBrainz with
    covers from the Cover Art Archive (served from `/api/cover`, saved on disk), and the
    now-playing block shows the song's cover as a square on the right. Lesson: the archive takes
    ~10 s per image, so covers get a longer timeout and are fetched as soon as the list is known;
    and a failed download must not be remembered as "no cover".
  - Square corners everywhere (covers, tiles, images, menus, room controls; pills stay round).
    /music: a shorter now-playing row with the cover filling its right end, albums four a row (up
    to eight). Tech stack (`stack` in site.json) under About and at the foot of /projects.
  - Home's name fills left to right through a band of orange and blue (`fill-spectrum`) instead
    of rising in. The about paragraph is gone: Tools I use sits under the role. "Resume" without
    accents everywhere; the footer lists Email, Resume, GitHub, LinkedIn, X; the /projects stack
    headings are underlined blue. Lesson: with a 300% sweep, the colour band must start past
    33.3% or it stays on the last letters when the sweep ends.
  - Page titles (Projects, Out and about, Music, Now) get the name's orange and blue sweep; the
    accent underline still fills in step. Lesson: tailwind-merge read `fill-title` and
    `fill-spectrum` as one SVG `fill` group and dropped the first, so `cn` now knows them.
  - Entry pages are one layout for every kind: no numbers band, the write-up and places on the
    blue field; trips lost their facts. The photo grid shows six on desktop and four on phones,
    the last blurred under "+N more". Projects take an optional `screenshot` for their page; the
    arrow box stays still and only its arrow turns.
  - Out and about holds trips and outings as well as rides (`kind` in each file; a trip has a
    place, dates and its own facts). The Srisailam sample became a Chikmagalur trip. Photos open
    in a viewer: a dark panel about 60% wide over the blurred page, scroll-snapping between
    photos, with arrow keys and buttons. Every button is square now; the music page cover fills
    its row; phones show four albums and a Show more; the Now dot is orange and aligned.
  - Phone polish: page headers are one block (a bigger title with the intro under it), the
    dither shows in the narrow phone gutters, Tools I use is one plain line per group, arrows are
    blue (no hover on phones), the Now date sits in the blue block, a bigger "Say hello".
  - The name's sweep starts at once: the desktop room used to build during it, which blocked the
    main thread and froze the animation (custom properties animate there). The room now waits
    until the intro is over. Pill buttons no longer lift on hover; the bio is one sentence after
    the role. Lesson: anything heavy at load stalls CSS animations of custom properties.
  - Projects: real write-ups for Ledge, this portfolio, Mockr and CalorEase (in that order, all
    featured on home); the placeholder project is gone.
  - Home: a written bio under the role (`bio`), plain links with no hover change, a tighter Path
    block and a more compact room card (it fits the first screen at 1920×1080 and 1440×900);
    the name sweep keeps its pace to the end so the colours run off the right. Footer resume
    gets the arrow; /projects stack headings back to orange.
  - The now-playing line polls `/api/track` every 15 s (server cache 10 s): a new song shows in
    about 20 s. Before, two stacked one-minute stale-while-revalidate caches (page and data) took
    two to three minutes and several reloads.

## Phase 8: Work and Life

- Started: 2026-12-09
- Finished: 2026-12-10
- Time taken: ~4 h (interview and copy ~1 h, plan, build, review and fixes ~3 h)
- Why: the owner worried that five tabs mixing work and personal pages read as casual to a
  recruiter, and that the copy (placeholders, generic lines) let the design down. Spec:
  [phase-8-work-and-life.md](specs/phase-8-work-and-life.md); copy:
  [phase-8-copy.md](specs/phase-8-copy.md); decision: ADR 0021.
- Shipped:
  - A content interview with the owner first; every line on Work and Life comes from it, linted with
    the taste skill's `copy-lint.mjs` (0 FAIL, 0 WARN). The client is "a US health insurer".
  - wp1 content and routing (Sonnet): new `pages.work` and `pages.life`, rewritten site, projects,
    now and rides; placeholder trips (Singur Dam, Goa, Pondicherry); redirects from `/projects`,
    `/moves`, `/moves/:slug` and `/music`; sitemap, room object links and terminal links.
  - wp2 Work page (Opus): intro, things I've built (ProjectGrid moved whole, hover preview kept,
    a "Next" row for the RAG app), path, tools, what I believe, currently. The room card is gone.
  - wp3 Life page (Opus): ride and trip rows in the project-row pattern with the hover preview,
    live music, off-the-clock rows; ride pages at `/life/<slug>`.
  - wp4 header and footer (Sonnet): Work and Life tabs (active also on `/room`, `/projects/*`,
    `/life/*`), the room button carries the old card's gradient, footer page links Work · Life · Now.
  - wp5 e2e (Sonnet): Work, Life, nav states, redirects, the room from the header button.
  - Review fixes (Opus implementer): job descriptions under the timeline, project titles as h3,
    one labelled region per section, one heading size across both tabs, dead room-prompt code and
    unused content keys removed, a ride's duration optional, placeholder projects not built.
- Lessons:
  - Interview before writing copy. The owner's answers gave facts (daily use, the first cloud
    server, Razorpay) that no copy rule can invent; the draft only needed one round of edits.
  - Check a draft against the owner's past decisions in this log: "Résumé" crept into the draft
    after the owner had chosen "Resume" without accents in phase 7.
  - Parallel worktree agents may start from an older commit; the brief should say which commit to
    check for and how to catch up (two of three agents had to merge first).
  - Give each content key one owner package. The reviewer caught copy that landed in content but
    no component rendered (the job summaries), because the Work package was told not to edit
    content and the content package did not own the layout.
  - A stale `next start` on port 3000 makes `pnpm test:e2e` test the old build; run the suite on
    its own port with `reuseExistingServer: false` when the structure changes.

## Phase 9: Loose parts

- Started: 2026-12-26 · Finished: 2026-12-27 (branch `feat/clean-redesign`; the owner merges and deploys)
- Time taken: two days, eight rounds with the owner, including a first version that was turned down
- Why: the owner asked for an all-out redesign with the same content and a free hand on everything
  else. Decision: ADR 0024. Look: `DESIGN.md`.
- First version, turned down: Work as one 3D motorcycle ride from dawn to dusk. The owner wanted a clean
  site with good animations instead. It is in a git stash on the owner's machine.
- Built on the branch:
  - Work: loose parts that fly from the name into working demos of Ledge, Trackr, Mockr and CalorEase;
    tools by project; a paragraph whose words get fixed as you read; the path drawn to scale.
  - Life: a photograph from each trip that flies into its trip, a record that turns with what is
    playing. (There was a toy for each hobby until the sixth round.)
  - Second round, from the owner's notes: the initials stay out of the header while the name is on
    show; Mockr redrawn after its real front end (questions asked from resume lines, graded, scored) and
    CalorEase after its demo video (the dish picked out of the 20 it knows, then what it takes to burn
    it); What I believe on one screen; a turntable for the music; the owner's thoughts first in Off
    the clock; a getaway to drive and the Seiko SSK003 on Hyderabad time; blue and orange.
  - Third round, from the owner's notes: every section, project and trip fits one laptop screen, with its
    parts landed by then; the intro as one text beside underlined links and bare logos; the names of
    Mockr and CalorEase above their demos; one orange Live site button with an arrow that flies; Currently
    on ruled lines; only the latest set in Trackr is a record; CalorEase at one height for every dish;
    project pages with screenshots only; the initials are the name's own letters, so they neither jump
    nor come back out of place; the trips' photos wait below their own trip; smaller music and toys; a
    sharp photo of jalebi (public domain).
  - Fourth round: dark by default; the name and the labels of Currently in grey instead of blue; bigger
    loose parts, closer together; This portfolio beside its words like Trackr, at the same size; the way
    to a project under its description (GitHub where nothing is running); a bar of dots and arrows under
    the screenshots; the real albums, with covers, as the list behind ListenBrainz.
  - Fifth round, after a review of this site and the live one as ten kinds of visitor (this one came out
    ahead, with things to take over from the other): who I am and what I want on the first screen of
    phones and tablets; Currently right after the projects, with freelance on its own line; a shorter
    Path that can be read from the start; year and stack under every project; parts that keep off the
    words at every size; Mockr, CalorEase and Ledge redrawn so that a laptop hardly shrinks them (some
    words were 9 to 11 px on a small one; a test now keeps them at 11 or more); a better search
    description.
  - Sixth round, from the owner's notes: the live site's slate instead of black; name and initials in
    white; the hero logos stay still; tasks in Ledge's demo; exercises with their progress in Trackr's;
    Currently last; the live site's blue Path back, with its line and the job descriptions; the page
    holds while the line runs and while the words of What I believe are put right; a smaller first
    photo on Life, and photos that go up with the title instead of rushing off; song titles that are
    never cut. The hobby toys (watch, getaway, target and the rest) were too gimmicky and are plain
    lines now; they are in a git stash on the owner's machine.
  - Seventh round, from the owner's notes: the parts of Work leave one after the other, and those of
    Ledge stay in sight until they lock in; Path without its blue block; the photos of Life fall
    again; grey links under the name that light up; Work in blue and Life in orange in the header; a
    picture behind the footer.
  - Eighth round: the footer's gradient of the live site instead of a picture; What I believe, the
    turntable and the footer as wide as everything else; bigger photos on Life that sink slowly, the
    first one in sight all the way into its trip. A design review after it (spacing and type measured on every page): one gap before the
    footer, the footer's corners clear of the header, a record that is never cut, trip photos that end on
    one line, and headings that stop growing with the window once their block does.
  - Last, the documents: DESIGN.md as a full design system, and the PRD, launch checklist, content guide and
    architecture rewritten for this site (they still described the room).
  - Project and trip pages, a 404 door that does not open, share images and icon.
  - Removed: the room, the terminal, the Signal components, three.js, R3F, drei, zustand, gsap, shadcn
    leftovers.
- Checked at the end: 259 unit tests; 124 end-to-end tests in Chromium, at phone to desktop sizes. Not checked:
  Safari, Firefox, a real phone (they are on the launch checklist).
- Lessons:
  - A size that follows the window needs a cap wherever the box around it has one. On a very wide screen the
    headings went on growing after their blocks had stopped.
  - Rewrite a document when the thing changes. A note on top saying "this part is history" left a PRD that was
    mostly about a room that no longer existed.
  - Show a big change in direction early: the whole 3D version was finished before the owner saw it.
  - Tight line heights make a heading's box cover what is above it. The back link on every project and
    trip page looked fine and could not be clicked on a desktop. There is now a test that checks every
    link and button for this.
  - Look for the cause of a slow frame by switching things off one at a time. The 220 ms one was an
    animated gradient underline, not the tilted words next to it.
  - Something that is hidden "until the script runs" needs a rule for every way of arriving: a load, a
    link from another page, and reduced motion. The initials were wrong in two of the three.
  - A demo has to say what the product is without its caption. The first CalorEase one was only a
    photograph and a number.
  - Words split into spans for animation lose their spaces for screen readers; keep a real space.
  - Fitting everything on one screen by shrinking it hides the cost: the page looked right and some
    words were 9 px. Measure the size words really have, not the size in the code.
  - One loud thing per screen. Each toy was liked by itself (the watch most); six in a row were a gimmick.
  - An animation tied to scrolling has to stay in sight from start to end. Parts that left and came back
    looked like two unrelated things.
  - Something that plays while you scroll needs the page to hold still, or it is over before it is seen.
  - A 1080p laptop shows about 730 px of page, not 1080. Design and test at that height first.
  - "Not set up here" can look like "placeholder". The music was live on the server and only empty on the
    owner's machine; the hand-written list behind a live source should be real too.
  - Do not measure something while it is still animating in. Coming back to Work, the letters were
    measured 0.35 em too low and stayed there. Better still, move the thing itself, not a copy of it.
- After the merge (2026-12-28): the hero moved to the middle. The owner found the text disconnected from the name, as it
  stood in another column and got stronger as it went. Two parts were added (Ledge's task box, Trackr's weight dial),
  and most now leave by the side they hang on. Also a new share image, and share addresses that no longer say
  `localhost` on project and trip pages.
  Then, from the owner's notes: quiet links again; Commit history (ADR 0025); one token for the gap under a heading, since
  "Things I've built" stood as far from Ledge as from the hero; parts that stay out of sight until the app before
  theirs is leaving; larger photos on Life that overlap; the initials lead to the top of the page you are on; headings
  and rows that come up with the page.
  - Lesson: what has to keep up with scrolling belongs to the browser, not to a script. A script that chases the scroll
    looks fine with a mouse wheel and rough under a thumb. The circle that opened a new theme had the same fault: it was
    drawn again on every frame, a fade is not.
  And a second round: all nine parts in the hero of a phone, some running off its
  sides; the first photo of Life above the words, growing on its way to Goa; photos that back away from the cursor; the
  other three spread out in the middle; "Say hello." on two lines on a phone; no Work and Life in the footer, and my name
  never split over two lines there.
  - Lesson: compare speeds only after scrolling through once. The first pass is slow whatever is on the page (pictures are
    unpacked then), and it nearly got the blur the blame.
  And a third: the blur was tried and taken out again (it also covered the demos); the first photo of Life goes home in one
  motion; a smaller record on a phone.
  - Lesson: two eased moves one after the other look like a stop, however well they are joined, because each one ends at
    rest. Draw one curve and give it the speed it should have at both ends. Printing its speed at every step showed it at once.
  And a fourth: a clue with a drawn arrow at every demo and at the tools, because the owner did not notice that their own
  tools could be pointed at; demos that fit one phone screen (Ledge 1062 to 657 px, Trackr 1215 to about 670, Mockr 884
  to 595, CalorEase 684 to 401); the tools three groups to a row on a phone; "Commit history" on one line at every width.
  - Lesson: something that only shows itself on hover does not exist until something on the page says so.
  And a fifth: parts that keep their shape and stay sharp when the real ones take over from the pictures (they bulged and
  turned soft two seconds after loading); the clues out in the margin, away from the buttons; limits on everything that
  can be pressed again and again; sets for every exercise (made up, like the first ones); numbers such as 62.5 off the
  buttons of the dial; the tools two groups to a row on a phone.
  - Lesson: something with `will-change` is drawn once, upright and at its own size. Stretch or tilt it and it is as soft
    as a photo of it. Draw it as large as it will be shown.
  And a sixth: the button with four crooked things under What I believe gave way to three details to try (four passes,
  menu path, trust your eye), picked by the owner from nine working sketches; the list of latest commits went,
  because GitHub's feed had missed ten days of pushes.
  - Lesson: a crooked corner is a bug, not a detail. A detail is what people feel and cannot name, so show the thinking
    behind it.

---

## After phase 9: the Studio and automatic deploys

- Started and finished: 2026-12-31
- Shipped: the Studio for rides and trips ([studio.md](studio.md), ADR 0026); the image built by GitHub and pulled by the VM, as
  Trackr does (ADR 0027), with the version in `/api/health`.
- Lessons:
  - Two Next builds with different routes cannot share a tsconfig: the types of one fail in the other. The Studio has its
    own `distDir` and `tsconfigPath`.
  - With `dynamicParams = false` the dev server learns of a new page only on the request after the first, which is a 404.
  - Loading a page with a `#hash` in an iframe scrolls the page around it as well.

## After phase 9: every device

- Started and finished: 2027-01-01
- Shipped: the parts of the hero the right way up in older Safari; a tap on one works on an iPhone; Enter adds a task typed while its box still floats; the orange plus out from
  under the header, and demo words of at least 11 px, on phones and foldables held sideways; greetings in other
  scripts with their letters apart; tests for foldables (`tests/e2e/devices.spec.ts`).
- Lessons:
  - `tan(atan2(…))` of lengths is wrong in Safari from before WebKit bug 313300 was fixed. Register the angle first (`--slope`).
  - Safari makes a tap into a click only on something with a click listener of its own; one on the document is not enough.
  - Smart App Control on Windows blocks Playwright's WebKit and Firefox. Its Docker image
    (`mcr.microsoft.com/playwright`) runs them, with the site reached at the computer's own address.

## After phase 9: Trackr again, and only words under What I believe

- Started and finished: 2027-01-02
- Shipped: Trackr's page, screens and demo as the app is now; the three details to try under What I believe removed, as the
  owner wants only the words there.
