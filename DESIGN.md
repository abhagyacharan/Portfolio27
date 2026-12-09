# Design

How the text site looks and moves, as shipped in phase 2.5. The source of truth for values is code:
`src/styles/tokens.css` (tokens), `src/app/globals.css` (Tailwind mapping and utilities) and
`src/components/ui/` (primitives). The owner's Signal design system, which this follows, is kept in
`docs/design/signal/`; the decision is ADR 0012; product context is `PRODUCT.md`.

## Principles

1. **Paper and ink, one field, one signal.** Neutrals do the work. A blue field is the one big colour
   block on a page; orange marks the one thing that matters or moves.
2. **Boxes, not cards.** The page is a frame divided by dashed hairlines into square cells. Rounded
   tiles live inside cells, never instead of them.
3. **Type is the image.** Hierarchy from size, weight and width on one variable family. No stock
   pictures; placeholders are flat Signal art fills.
4. **Motion has a job** (reveal, relate, show that something is live) and stops for reduced motion.
5. **Inversion is a theme.** Dark blocks are `data-theme="dark"`, never a hand-picked grey.

## Colour

| Token | Paper | Ink (`data-theme="dark"`) | Use |
|---|---|---|---|
| `bg` | `#f7f5ef` (eggshell) | `#1b1b19` (charcoal) | page ground |
| `surface-alt` | `#efece4` | `#262624` | grey bands, quiet tiles |
| `surface-sunk` | `#e5e1d7` | `#30302d` | placeholders, inline code |
| `ink` / `ink-soft` | `#0f0f0e` / `#2e2e2b` | `#f1f1ee` / `#d6d6d0` | text |
| `muted` | `#5e5e5a` | `#a3a39c` | secondary text, mono labels |
| `line` / `line-strong` | 14% / 28% ink | 16% / 30% paper | hairlines, dashed grid, hover borders |
| `signal` | `#ff4a1c` | `#ff4a1c` | small accents only |
| `field` / `field-hi` / `on-field` | `#0b63ce` / `#3f8ef0` / `#fbfbf9` | same | the blue block |

Dark mode (phase 7): the `dark` class on `<html>` applies the ink column to the whole site, set
before first paint from localStorage or the system setting; the toggle crossfades (300 ms view
transition). The room overlay forces paper tokens (`data-theme="light"`): it has no dark mode.
The blue field (home's Path) carries a soft film grain (an SVG noise layer that only darkens). Dashed rules are
drawn as repeating gradients: `--rule-w` 1.5px, `--dash` 7px, `--dash-gap` 7px. The footer sits on
a static "image": near-black with soft orange and blue glows and grain (`footer-art`); home's
room card uses the same gradient rearranged for a short row (`room-art`). The side
gutters on desktop play a quiet Bayer dither of blue and orange dots at about a fifth opacity
(`Dither.tsx`; static with reduced motion, absent on phones, paused while the room is up).

Rules: at most one `[data-field]` per page, two on home (About and Path; an e2e test checks it). Orange: scroll progress line,
status pulse, focus ring, the brand full stop, a hovered display title (≥ 48px). Never body-size
text on paper, never on the field (inside `[data-field]` the `signal` token maps to `on-field`). The
room (phase 6) uses the same tokens: a light Signal palette for the 3D objects in
`src/room/materials.ts` (each colour commented with its token) and paper overlays. The old teal and glow
tokens are gone from the room.

## Type

- **Bricolage Grotesque** (variable: `opsz` 12–96, `wdth` 75–100, `wght` 200–800) for everything.
  Body text at `opsz` 14, display at 96, composed from `--opsz` / `--wdth`.
- **The light word:** one word per heading in weight 200, width 75 (`light-word`; `AccentTitle`
  renders the `accent` part of a title this way).
- **JetBrains Mono** 12px uppercase +0.02em (`label`) for dates, data, stack, counts and section
  numbers set in their own grid column. Never as a kicker above a heading.
- Scale utilities: `type-wordmark`, `type-display-xl`, `type-display-l`, `type-headline`,
  `type-title`, `type-lede`, `type-prose`, `type-body`, `type-body-s`, `type-data`.

## Layout

- `Frame`: a centred column, max 1440px, 20px margins on phones and 40px on desktop, with fixed
  full-height dashed side rules. One per page.
- `Section` (`rules`, `band`, `marks`): a row with full-bleed dashed rules, optional grey band and `+`
  marks where rules cross the frame.
- `Cells` (`1 | 2 | 3 | 4 | wide | index`) and `Cell` (`pad md | lg | none`): boxes divided by dashed
  rules; they stack with dashed separators on phones. `index` is the 2/7/3 split shared by page
  headers and the project list, so column rules line up.
- `Field`: a `Cell` with the blue fill, its highlight and on-field text.
- Home (phase 6): one column on one left grid line: intro, about on the blue field, work, a
  full-width room prompt that expands into the full-screen `/room` (React `<ViewTransition>`),
  then teasers and the footer. `/room` has no header or frame. Subpages: `SubpageShell` (header, `Frame`, footer)
  and `PageHeader` (title in the wide cell, intro in the aside).

## Components

**Square corners.** Images, covers, art tiles, cards, panels, menus, code blocks and the room's
controls all have square corners, like the dashed grid they sit on. Buttons, the nav highlight
and the arrow boxes are square too; only status dots and timeline markers are round.

shadcn/ui on Radix, restyled (ADR 0011): `Button` (square: `solid`, `ghost`, `signal`, `link`;
44px tall on touch; `data-arrow` icons rotate −45° on hover), `Badge` (`tag`, `status`, `outline`,
`signal`), `Sheet` (phone menu: paper, `shadow-panel`). Ported Signal patterns: WorkList rows
(projects), Prose (MDX), Rows (Now), ArtTile (music covers), stat cells (Moves),
status pill, the hover preview (a cover that follows the cursor on project rows), the ink footer with the decorative wordmark. Icons: lucide
at stroke 1.75.

## Motion

Tokens: 200ms (colour), 350ms (arrows), 600ms (titles, sheets); buttons only change colour (300ms), they do not lift; `ease-out`
`cubic-bezier(.2,.8,.2,1)`, `ease-swap` for stepped changes.

- `rise`: title words rise in, 70ms stagger (`--i`), once on load.
- `reveal`: sections fade up as they enter (`animation-timeline: view()`); visible where scroll
  timelines aren't supported.
- `progress-line`: 2px signal line along the header (`scroll(root)`).
- Work rows: the title turns signal (it does not move), the arrow disc turns field blue, other
  rows dim to 32%.
- Nav highlight: one ink box slides to the active link (450 ms ease-out); none on first paint.
- `fill-title`: the Projects and Moves titles start light grey and fill with ink left to right on
  load (1.3 s). `fill-spectrum` (home's name and the page titles): the same fill, 1.5 s at an even pace that ends at
  full speed, with a band of orange then blue at its leading edge that runs off the right; only
  ink is left.
- `status-pulse`: the live dot.
- Hover preview (gsap, ADR 0016): `quickTo` cursor follow (0.5 s, power3.out), scale and fade in
  0.4 s and out 0.3 s, the cover strip slides 0.5 s; off on touch, narrow screens and with reduced
  motion. Only on `/projects`.
- Room zoom (ADR 0017): the photo grows from the prompt (or the nav button) to the viewport in
  0.9 s and shrinks back in 0.8 s (power3.inOut; transform and clip-path only); instant with
  reduced motion.
- `prefers-reduced-motion`: all of it stops; content is fully visible.

## Accessibility

AA contrast for every text token pair in use; focus ring 2px signal with a 3px offset (in the base
layer, so components can override it deliberately); every control a real link or button, 44px on
touch; the wordmark is decorative (`aria-hidden`), the real name is the h1.
