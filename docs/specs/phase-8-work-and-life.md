# Phase 8: Work and Life

Started 2026-12-09. Owner approved the layout and the copy in chat on 2026-12-09.

## 1. Goal

Two tabs instead of five pages. **Work** (`/`) is the professional single scroll a recruiter reads in
under a minute. **Life** (`/life`) is the personal side. All copy is rewritten from the owner's
interview answers: [phase-8-copy.md](phase-8-copy.md) is the source of every visible line, word for
word. Nothing in it may be reworded or added to by an implementer; a missing label (an aria-label, a
link) is written in the same plain voice and named in the report.

## 2. Design rules (unchanged Signal system)

The design system does not change. Every package keeps:

- **Square everything:** no rounded buttons, pills, cards or images (the existing radius tokens only).
- The dashed grid (`Section`, `Cell`, `Cells`, `Field`, `Partition`), the blue field, orange
  underlines, the eggshell paper and charcoal dark mode, the fonts and type classes (`type-*`).
- The existing motion: `reveal` on scroll, the left-to-right colour sweep on titles (`FillTitle`,
  `AccentTitle`), the hover underline draws, the GSAP `HoverPreview` on rows, the nav pill slide.
- Tokens only (`src/styles/tokens.css`); no new hex values; `prefers-reduced-motion` respected.
- From the taste skill: the intro alone on the first screen at desktop; one idea per section; no
  caption under any image; equal left and right content edges; no eyebrow labels over headings.

## 3. Navigation

- Nav links: **Work** (`/`) and **Life** (`/life`). Work is active on `/`, `/room` and
  `/projects/*`; Life is active on `/life` and `/life/*`. `/now` and 404 show no active tab.
- **Step into my room** stays in the header as a square button that carries the gradient the room
  card has today (the footer's grainy gradient). The same on the phone menu's room link. It keeps
  `data-room-trigger`; with no `data-room-prompt` card on the page the room already zooms from it
  (`closeTarget` in `src/room/stage/RoomStage.tsx`).
- The footer gains one small row of page links: Work · Life · Now (labels from `pages.json`).

## 4. Work (`/`)

In order, each a `Section`:

1. **Intro** (fills the first screen at desktop): name with the colour sweep, the role line, the
   intro paragraph, links Email me · Résumé · GitHub · LinkedIn (square buttons/links as today).
2. **Things I've built** (`id="projects"`): today's `ProjectGrid` from `/projects`, moved whole, with
   its scroll reveal and `HoverPreview`. Rows open `/projects/<slug>`. A placeholder "Next" row for
   the RAG app (the grid already supports placeholder entries).
3. **Path**: `HomePath`/`HomeTimeline` with the new Accenture text.
4. **Tools I build with**: `StackList` (columns).
5. **What I believe**: the belief paragraph set large (a type moment), no box around it.
6. **Currently**: Building / Also building / Looking for rows, and a link to `/now`.

The room card (`RoomPrompt`) is removed from the page. `/room` keeps rendering the Work page under
the overlay.

## 5. Life (`/life`)

1. **Header**: `PageHeader` with title "Life" (colour sweep) and the line "What I do when I'm not at a
   screen."
2. **Rides and trips** (`id="rides"`): the lead line, then rows in the same pattern as the project
   rows (title, place, date, distance where it is a ride), with `HoverPreview` floating the cover.
   Rows open `/life/<slug>` (today's ride detail page: photo grid and viewer). Strava's `MovesLive`
   below when there is data; `MovesEmpty` logic as today when there is neither.
3. **Music** (`id="music"`): `LiveTrack` (page variant) and `MusicGrid`, live, unchanged.
4. **Off the clock** (`id="off-the-clock"`): plain text rows, a bold name and one line each, from
   `pages.json`. No cards, no icons.

Rides and trips content: Ananthagiri Hills (group ride), Singur Dam (solo, about 180 km there and
back), Chikmagalur, Goa, Pondicherry. Dates and photos are placeholders (`placeholder: true`, the
existing sample treatment) until the owner adds real ones.

## 6. Routes and links

- New: `/life`, `/life/[slug]` (today's `/moves/[slug]` moved).
- Removed index pages: `/projects`, `/moves`, `/music`. Permanent redirects in `next.config.ts`:
  `/projects` → `/#projects`, `/moves` → `/life`, `/moves/:slug` → `/life/:slug`, `/music` →
  `/life#music`. `/about` → `/` stays.
- `/projects/[slug]` stays; its back link goes to `/#projects`. Ride detail back link → `/life#rides`.
- Room objects: shelf `/`, desk `/#projects`, records `/life#music`, bike `/life#rides`,
  corkboard `/now`. Terminal section links updated to match.
- Sitemap: `/`, `/life`, `/now`, `/room`, project and ride slug pages.

## 7. Now

`/now` stays as a page with the new content; reachable from Work's Currently block and the footer.

## 8. Out of scope

New colours or fonts, the room scene itself, live-data code, real photos (owner task), deploy.

## Build plan

### wp1: content and routing foundation
Model: sonnet
Depends on: none
Files: `content/**`, `src/content/**`, `next.config.ts`, `src/app/sitemap.ts`, `src/app/(site)/moves/**`
(move `[slug]` to `src/app/(site)/life/[slug]/`, delete `moves/page.tsx`), `src/app/(site)/music/page.tsx`
(delete), `src/app/(site)/projects/page.tsx` (delete; keep `projects/[slug]`), `src/lib/room/**`,
`src/room/terminal/data.ts`, `src/lib/terminal/**`, and the unit tests beside them.
Do: write every line of phase-8-copy.md into content (site.json role/about/bio/work, projects
frontmatter and bodies where the copy changes them, now.mdx, rides). Add `pages.work` (name "Work",
section headings, belief, currently rows, now link label) and `pages.life` (name "Life", title, intro,
section headings, rides lead line, `hobbies: [{name, line}]`), and footer page-link labels; extend the
Zod schemas. Keep existing keys other components still read. Add ride/trip entries for Singur Dam,
Goa and Pondicherry as placeholders (copy an existing entry's shape, placeholder SVG covers like the
others). Redirects, sitemap, room object hrefs and terminal links per §6.
Done when: checks pass; `getPages().work` / `.life` load with the new copy; old index routes gone and
redirects in place; ride detail renders at `/life/<slug>`; room and terminal tests updated to the new
hrefs.
Out of scope: any component under `src/components/**`, the header, footer, home or life page layout.

### wp2: Work page
Model: opus
Depends on: wp1
Files: `src/components/site/home/**`, `src/app/(site)/page.tsx`, `src/components/site/ProjectDetail.tsx`
(back link only), `src/room/RoomPrompt.tsx` (delete if unused).
Do: §4. Reuse `ProjectGrid`, `HomePath`, `StackList` as they are (props only; do not edit
`ProjectGrid.tsx` or `HoverPreview.tsx`). New small components for the belief and currently
sections. Remove `HomeSplit`/`HomeProjects` if unused.
Done when: the page renders §4 in order at 1440 and 375 px, in light and dark; projects rows keep the
hover preview; no room card; checks pass.
Out of scope: header, footer, life page, content files.

### wp3: Life page
Model: opus
Depends on: wp1
Files: `src/app/(site)/life/page.tsx` (new), `src/app/(site)/life/[slug]/page.tsx` (labels and
metadata only), `src/components/rides/**`, `src/components/site/life/**` (new).
Do: §5. Ride rows use the project-row pattern with `HoverPreview` (import it; do not edit it).
Back link on the detail page per §6. `revalidate = 60` as the moves and music pages had.
Done when: the page renders §5 in order at 1440 and 375 px, light and dark; rows hover a cover and open
detail pages; music still live; checks pass.
Out of scope: header, footer, home, `MusicGrid`/`LiveTrack`/`MovesLive` internals, content files.

### wp4: header, footer and Now
Model: sonnet
Depends on: wp1
Files: `src/components/site/SiteHeader.tsx`, `src/components/site/SubpageShell.tsx`,
`src/components/site/SiteFooter.tsx`, `src/app/(site)/now/page.tsx`, `src/app/globals.css` (only a
gradient utility for the room button if one is needed, reusing the existing footer gradient tokens).
Do: §3 and §7. Nav active rules per §3 (a link may carry extra path prefixes it is active on).
Done when: two tabs plus the gradient room button at desktop and in the phone menu; active states right
on every route; footer page links; room still opens from and closes into the button; checks pass.
Out of scope: home, life, content files.

### wp5: end-to-end tests
Model: sonnet
Depends on: wp2, wp3, wp4 (runs on the merged branch)
Files: `tests/e2e/**`
Do: update the e2e suite to the new routes and nav (room object list and subpages, moves spec becomes a
life spec, live-room music and moves checks, redirects for `/projects`, `/moves`, `/music`).
Done when: `pnpm test:e2e --workers=2` passes on desktop and phone projects.
Out of scope: app code (report app bugs instead of fixing them).

Order: wp1 alone in this checkout, committed. Then wp2, wp3 and wp4 in parallel worktrees. Merge, run
checks, then wp5. Then review.
