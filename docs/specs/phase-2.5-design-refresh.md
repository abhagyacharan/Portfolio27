# Phase 2.5: Design refresh (Signal on a dashed grid)

Status: building (owner asked for it on 2026-12-07 and waived the stop points for the rest of the phases)
Started: 2026-12-07
PRD: [../prd.md](../prd.md) §4 (pages), §8 (quality) · ADR: [0012](../adr/0012-signal-design-system.md),
[0011](../adr/0011-shadcn-ui-components.md) · References: `docs/design/signal/` (the owner's Signal
design system, copied from Claude Design), runeicons.com (layout reference only)

## 1. Goal

The text site gets a new look: a mostly white page divided into boxes by dashed hairlines (the
"blueprint grid" the owner liked on runeicons.com), built with the owner's **Signal** design system:
its typography (Bricolage Grotesque variable + JetBrains Mono), motion, paper/ink neutrals and the
orange signal accent, plus one saturated blue field per page used as a background block.

The 3D room is not redesigned. Its scene, objects, camera and panel geometry stay as they are; the
room's box keeps its dark ground (Signal's "ink" theme), and only its overlay typography follows the
new fonts.

## 2. In scope

### 2.1 Tokens (src/styles/tokens.css, src/app/globals.css)
Two themes on the same token names, per Signal's rule "inversion is a theme, not a colour":

| Token | Paper (`:root`) | Ink (`[data-theme="dark"]`) | Use |
|---|---|---|---|
| `bg` | `#fbfbf9` | `#0f0f0e` | page ground (near white, D1) |
| `surface-alt` | `#f1f1ee` | `#1d1d1b` | grey bands between sections, quiet tiles (Signal paper) |
| `surface-sunk` | `#e6e6e1` | `#262624` | placeholders, inline code |
| `ink` | `#0f0f0e` | `#f1f1ee` | text, solid controls |
| `ink-soft` | `#2e2e2b` | `#d6d6d0` | body text where `ink` is too heavy |
| `muted` | `#5e5e5a` | `#a3a39c` | secondary text, mono labels (AA on both grounds) |
| `line` | `rgba(15,15,14,.14)` | `rgba(241,241,238,.16)` | hairlines, the dashed grid |
| `line-strong` | `rgba(15,15,14,.28)` | `rgba(241,241,238,.3)` | hover borders |
| `signal` | `#ff4a1c` | `#ff4a1c` | the accent (rules in §2.3) |
| `on-signal` | `#0f0f0e` | `#0f0f0e` | text on a signal fill |
| `field` | `#0b63ce` | `#0b63ce` | the blue background block (D2) |
| `field-hi` | `#3f8ef0` | `#3f8ef0` | the field's soft radial highlight |
| `on-field` | `#fbfbf9` | `#fbfbf9` | text on the field (≥ 5:1) |

- Spacing, radius, shadow, duration and easing tokens from `docs/design/signal/tokens.json`
  (radius 14/20/28/32/pill; `shadow-panel`, `shadow-float`; 200/350/600 ms; `ease-out`
  `cubic-bezier(.2,.8,.2,1)`, `ease-swap` `cubic-bezier(.75,0,.25,1)`).
- The old dark-site tokens that only the room overlay still uses (`teal`, `glass-*`, `surface-1/2`
  and the like) keep working inside `[data-theme="dark"]`, so the room overlay looks as it does now.
  Tokens nothing uses any more are deleted, not left behind.
- shadcn colour names stay mapped onto the tokens (ADR 0011); `ring` becomes `signal`. Any new radius
  or shadow token is added to `cn`'s `extendTailwindMerge` config.
- `viewport.colorScheme` becomes `light`, `themeColor` `#fbfbf9`. The body loses its radial glows.

### 2.2 Type (src/app/layout.tsx)
- `next/font/google` (already in Next, no new dependency, self-hosted at build so no request to
  Google at runtime): **Bricolage Grotesque** with the `opsz` and `wdth` axes and the full weight
  range, and **JetBrains Mono** 400/500/700. Geist, Geist Mono and Instrument Serif are removed.
- Scale from Signal (`docs/design/signal/tokens.json` type groups), sized down where the site's
  column is narrower: display sizes use `clamp()`, line-height 0.86–0.95, tracking −0.045 to
  −0.06em, `font-variation-settings: 'opsz' 96` above 40px and `'opsz' 14` for body text.
- The **light word** replaces the serif-italic accent: the `accent` part of every `AccentTitle`
  renders in weight 200, width 75 (Signal's `.sg-lt`). One per heading, as now. The brand mark is the
  typeset name with a signal full stop: `Aela.` (the header) and `Aela Bhagya Charan` in the h1.
- Mono labels: 12px, uppercase, +0.02em, `muted`. Only where they carry meaning (dates, data, stack,
  counts, section numbers set in their own grid column), never as a kicker stacked above a heading.

### 2.3 Colour rules
- Paper and ink do almost all the work. Orange `signal` is small and meaningful: the scroll progress
  line, the status dot pulse, the focus ring, the brand full stop, the hovered work-row title (display
  size, ≥ 48px), the live dot of a widget, hover fills of solid buttons and arrow discs, a route's
  start dot, and text or letters on ink (the footer). Never body-size text on paper (3:1).
- The blue `field` is the one big colour moment per page: a box of the grid filled with the field
  (flat colour plus a soft `field-hi` radial highlight, like the blue tile on runeicons), carrying
  `on-field` text. At most one per page. Orange never sits on the field.
- Dark (ink) blocks are the same components with `data-theme="dark"`: the room box, and optionally the
  footer. Two ink blocks never touch.

### 2.4 The dashed grid (layout language)
- A centred frame, max width ~1280px, with full-height **dashed vertical rules** on its left and right
  edges (fixed to the viewport, behind content) and **full-bleed dashed horizontal rules** between
  sections. Inside a section, boxes ("cells") are separated by dashed rules, never by gaps with
  shadows. Dashes: 1px, `line` colour.
- Optional `+` marks where a horizontal rule crosses the frame edge (small, `line-strong`).
- Some sections sit on a `surface-alt` band (runeicons' grey band) to vary the rhythm: paper, band,
  paper, field, ink footer.
- Cells hold content with generous padding (Signal `space-6`/`space-7`); rounded tiles inside a cell
  are allowed (Bento, art tiles) but cells themselves are square-cornered.
- Build it as small reusable pieces in `src/components/ui/` (for example `Frame`, `Section`, `Cells` /
  `Cell`, `Band`, `Field`) so pages compose boxes rather than repeating border classes.
- Phones (375px): the frame edges sit at the 20px page margin; cells stack into one column, each still
  separated by a dashed rule. Exceptions: small tiles stay in a grid (music covers in two columns,
  the three Moves totals in a row).

### 2.5 Motion (Signal motion section)
- Page title: letters or words rise in, staggered (~70ms), once, on load (replaces `rise`).
- Sections fade up as they enter (`animation-timeline: view()`, CSS only, no JS; content is visible
  where the browser has no scroll timelines).
- A 2px `signal` progress line fills along the header as the page scrolls (`scroll(root)`).
- Work rows (Projects): the hovered title slides ~28px and turns `signal`; other rows dim to 32%;
  arrows rotate −45° to point out.
- The status dot pulses. Bento tiles lift and tilt half a degree on hover.
- `prefers-reduced-motion`: everything above stops; content is fully visible.

### 2.6 Pages (all words stay in `content/`)
- **Site chrome**: header (brand `Aela.`, nav, progress line) sits on the frame's top row, separated by
  a dashed rule; phone menu stays the shadcn Sheet, restyled (paper, `shadow-panel`). Footer: links
  and the big decorative wordmark `Aela.` (aria-hidden, the real name is in the h1), optionally ink.
- **Home** `/`: keeps PRD §4.1's structure: text column beside the room on desktop, text first then
  room on phones; five-second essentials above the fold. The text column becomes a stack of dashed
  cells (intro with name, role, status pill; about; work; projects; off the clock as a Bento-like 2×2;
  education; contact). The room fills its box with the ink theme; the room's internals are unchanged.
- **Projects**: Signal WorkList (large rows: number, title, one-liner, year, stack, arrow), not a
  card grid. Placeholder projects use the outlined `--next` row.
- **Project detail**: Signal Prose for the MDX, a meta cell (year, stack, links), a "next project" row.
- **Moves**: header, the empty state in cells; totals as Readout/stat cells (the field is a good fit
  for the totals box).
- **Music**: art tiles in a grid of cells; covers without an image use flat Signal art fills
  (`--alt`, `--ink`, `--disc`, `--stripe`, `--outline`), no gradient blobs.
- **Now**: Signal Rows (label / value), updated date in mono.
- **About**: Prose for the story, Signal Timeline for the path (work and education), contact cell.
- **404** and **/room**: same chrome; `/room` keeps the full room with the ink theme.
- Page headers use Signal's SectionHeader idea on the grid: title in the wide cell, a short intro in
  the aside cell; a `(NN)` number with a count only where it carries data (for example
  `(02) Projects · 3`).

### 2.7 Components
- Keep shadcn/ui (Button, Badge, Sheet, Separator) restyled to the tokens: pill buttons in `solid`
  (ink), `ghost` (line border) and `signal` variants from Signal's Button; Chip/Tag from Signal's Chip.
- Signal is CSS-only: port the patterns into React components and Tailwind utilities, do not copy
  `bundle.css` wholesale or add its `sg-` class names to the site.
- Inline lucide icons stay (they match Signal's 1.5–1.8 stroke icon spec at `strokeWidth={1.75}`).

### 2.8 Tests and checks
- Update `tests/e2e/site.spec.ts` where selectors or text changed; add a check that the dashed frame
  renders and that no page has more than one `[data-field]` block.
- Checks per CLAUDE.md, e2e on desktop and phone, and impeccable's detector on `src/` with no new
  findings left unexplained.

## 3. Out of scope
- The 3D scene, objects, camera, lighting and panel geometry (the room look stays; phase 3 changes
  lighting by time of day).
- Signal's Ask console and Command palette (parked in `docs/ideas.md`); the terminal (phase 3) may
  borrow the Ask console's look.
- New pages or content; real copy (phase 5).

## 4. Decisions taken by default (owner can override)
- **D1 Near-white ground.** The owner asked for "the whole website white", and Signal's paper is
  `#f1f1ee`. The page ground is `#fbfbf9` and Signal's paper becomes the grey band colour. Flip: set
  `--bg` to `#f1f1ee`.
- **D2 Blue as the field, orange as the signal.** The owner likes Signal's colours and runeicons'
  blue background blocks. Both stay, in separate jobs: blue is a large background block (one per
  page), orange is small, meaningful accents. The blue (`#0b63ce`) leans slightly toward green, as the
  owner described. Flip: change `--field`, or set it to `var(--signal)` for pure Signal.
- **D3 The room keeps its dark look** (ink theme on its box) because the owner said not to change the
  room. Only fonts change in its overlay.
- **D4 Section numbers** appear only in their own grid column with a count, not as eyebrow kickers,
  to keep PRODUCT.md's "no decorative eyebrows" rule.
- **D5 Phase number 2.5**, so the later phases keep their PRD stage numbers.

## 5. Done when (phase level)
- Every text page uses the new tokens, fonts and dashed grid, at 375px and 1440px, by keyboard, with
  reduced motion.
- At most one blue field per page; orange only in the roles listed in §2.3; AA contrast everywhere.
- The room works as before (live, fallback still, panels, `?focus=`), on its ink box.
- Checks and e2e pass; PRODUCT.md, DESIGN.md, ADR 0012 and the build log are updated.

## Build plan

Order: wp1 → (wp2 ∥ wp3) → wp4.

### wp1: Signal foundation and the dashed grid
Model: opus
Depends on: none (phase 2 merged first)
Files: `src/styles/tokens.css`, `src/app/globals.css`, `src/app/layout.tsx`, `src/lib/cn.ts`,
`src/components/ui/**`, `src/components/site/{SiteHeader,SiteFooter,SubpageShell,PageHeader,PageContainer,AccentTitle}.tsx`,
`src/app/(site)/layout.tsx`, `src/room/**` (only to put `data-theme="dark"` on the room's root and
fix overlay classes that break), `content/pages.json` + `src/content/schemas.ts` (only new chrome labels)
Do: §2.1–§2.5 and §2.7: tokens in two themes, fonts, the light word, utilities (reveal, progress,
label, light word, field), the grid primitives, shadcn restyle, header/footer/subpage shell/page header.
Done when: every page renders on the new tokens and frame without broken colours (pages may still use
old inner layouts); the room looks as before on its ink box; checks pass; screenshots at 375 and 1440
of `/`, `/projects` and `/room` viewed.
Out of scope: page bodies (wp2, wp3).

### wp2: Home on the grid
Model: opus
Depends on: wp1
Files: `src/app/page.tsx`, `src/components/site/home/**`, `src/components/site/RoomStill.tsx`
Do: §2.6 Home: text column as dashed cells, status pill, Bento-like off-the-clock tiles (keep wp4's
panel-opening behaviour), contact cell, the room box (internals untouched), the home's one field.
Done when: five-second essentials above the fold at 1440×900 and 375×812; tiles still open panels;
the room and its fallback work; checks pass.
Out of scope: subpages, the room's internals.

### wp3: Subpages on the grid
Model: opus
Depends on: wp1
Files: `src/app/(site)/**/page.tsx`, `src/components/site/{ProjectGrid,ProjectDetail,MovesEmpty,MusicGrid,AboutPath,NotFoundContent,RoomLink}.tsx`,
`src/components/mdx/**`, `src/app/not-found.tsx`, `src/app/room/page.tsx`
Do: §2.6 for Projects (WorkList), project detail (Prose, next row), Moves, Music (art tiles), Now
(Rows), About (Timeline), 404, /room.
Done when: each page matches §2.6 at 375 and 1440, one field at most per page, checks pass.
Out of scope: home, chrome, tokens.

### wp4: Verify, e2e and docs (orchestrator)
Model: orchestrator
Depends on: wp2, wp3
Do: §2.8; browser pass at both widths, reduced motion, keyboard; impeccable detector; reviewer;
PRODUCT.md brand section, DESIGN.md, build log.
