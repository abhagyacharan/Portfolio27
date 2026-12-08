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
| `bg` | `#fbfbf9` | `#0f0f0e` | page ground |
| `surface-alt` | `#f1f1ee` | `#1d1d1b` | grey bands, quiet tiles |
| `surface-sunk` | `#e6e6e1` | `#262624` | placeholders, inline code |
| `ink` / `ink-soft` | `#0f0f0e` / `#2e2e2b` | `#f1f1ee` / `#d6d6d0` | text |
| `muted` | `#5e5e5a` | `#a3a39c` | secondary text, mono labels |
| `line` / `line-strong` | 14% / 28% ink | 16% / 30% paper | hairlines, dashed grid, hover borders |
| `signal` | `#ff4a1c` | `#ff4a1c` | small accents only |
| `field` / `field-hi` / `on-field` | `#0b63ce` / `#3f8ef0` / `#fbfbf9` | same | the blue block |

Rules: at most one `[data-field]` per page (an e2e test checks it). Orange: scroll progress line,
status pulse, focus ring, the brand full stop, a hovered display title (≥ 48px). Never body-size
text on paper, never on the field (inside `[data-field]` the `signal` token maps to `on-field`). The
room (phase 6) uses the same tokens: a light Signal palette for the 3D objects in
`src/room/materials.ts` (each colour commented with its token), paper overlays, and the small 4 px
radius (`--r-xs`) for every room control, panel and the terminal window. The old teal and glow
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

- `Frame`: a centred column, max 1280px, 20px margins on phones and 40px on desktop, with fixed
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

shadcn/ui on Radix, restyled (ADR 0011): `Button` (pill: `solid`, `ghost`, `signal`, `link`;
44px tall on touch; `data-arrow` icons rotate −45° on hover), `Badge` (`tag`, `status`, `outline`,
`signal`), `Sheet` (phone menu: paper, `shadow-panel`). Ported Signal patterns: WorkList rows
(projects), Prose (MDX), Rows (Now), ArtTile (music covers), stat cells (Moves),
status pill, the hover preview (a cover that follows the cursor on project rows), the ink footer with the decorative wordmark. Icons: lucide
at stroke 1.75.

## Motion

Tokens: 200ms (colour), 350ms (arrows, lifts), 600ms (titles, sheets); `ease-out`
`cubic-bezier(.2,.8,.2,1)`, `ease-swap` for stepped changes.

- `rise`: title words rise in, 70ms stagger (`--i`), once on load.
- `reveal`: sections fade up as they enter (`animation-timeline: view()`); visible where scroll
  timelines aren't supported.
- `progress-line`: 2px signal line along the header (`scroll(root)`).
- Work rows: title slides and turns signal (display sizes only), other rows dim to 32%.
- `status-pulse`: the live dot.
- Hover preview: follows the cursor like gsap `quickTo` (0.4 s, power3.out), scales in 0.4 s and out
  0.3 s (power2.out), slides the cover strip one image per row; off on touch, below 768 px and with
  reduced motion (snaps).
- Room prompt: the cell grows into the full-screen room over 600 ms; instant with reduced motion.
- `prefers-reduced-motion`: all of it stops; content is fully visible.

## Accessibility

AA contrast for every text token pair in use; focus ring 2px signal with a 3px offset (in the base
layer, so components can override it deliberately); every control a real link or button, 44px on
touch; the wordmark is decorative (`aria-hidden`), the real name is the h1.
