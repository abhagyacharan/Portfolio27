# Signal

> The design system of the site before phase 9, kept for reference. The site now follows [DESIGN.md](../../../DESIGN.md)
> (ADR 0024).

Paper, ink and one loud signal. Signal is a design system for developer portfolios and product sites that want to feel edited rather than templated. Big variable type does the talking, one orange accent marks what matters, and the interface answers back.

It came out of the "Signal" concept for Aela Bhagya Charan's portfolio, and is written so any project can use it.

## Principles

1. **Paper and ink, one signal.** Two neutrals and one accent. If something is orange, it is the most important thing in view, or it is moving.
2. **Inversion is a theme, not a colour.** Dark blocks are the same components with `data-theme="dark"`: `surface` becomes ink and `ink` becomes paper. Never hand-pick a "dark grey" for one block.
3. **Type is the image.** No stock pictures, no illustrations of people. Hierarchy comes from size, weight and width on one variable family. Covers and placeholders are flat fields and geometry.
4. **Motion has a job.** Every animation either explains a relationship (a filter, a reveal, a preview that follows the cursor) or shows that something is live (a pulse, an equaliser). Nothing bounces.
5. **Interfaces talk back.** Prefer one conversational or searchable entry point (the ask console, the command palette) over another grid of links.

## Content fundamentals

- **Voice:** first person, plain, specific. "I build software that ships." Not "Passionate innovator leveraging synergies."
- **Sentence case** everywhere, including buttons and headings. Uppercase only in mono labels.
- **Numbered sections.** Section labels read `(02) Work · 03 shipped`: a number in brackets, a name, an optional count.
- **One light word.** A display heading may set one word in the light, narrow cut (`.sg-lt`): "Selected *work*", "Skip the scroll. *Just ask.*" Never two.
- **Verbs on buttons:** "See the work", "Copy", "Open the Mockr case study". Arrows mean motion: `→` goes somewhere on the page, `↗` leaves it.
- **Placeholders** use square brackets, `[Your degree]`, so they're obvious until filled. Never lorem ipsum.
- No emoji.

## Colour

| Token | Paper | Ink | Use |
| --- | --- | --- | --- |
| `surface` | #F1F1EE | #0F0F0E | Page ground |
| `surface-alt` | #E6E6E1 | #1D1D1B | Quiet fields, bubbles, placeholders |
| `ink` | #0F0F0E | #F1F1EE | Text, solid controls |
| `muted` | #5E5E5A | #A3A39C | Secondary text, labels |
| `line` | 14% ink | 16% paper | Hairlines |
| `signal` | #FF4A1C | #FF4A1C | The accent |
| `on-signal` | #0F0F0E | #0F0F0E | Text on signal |

Rules:
- **Signal is never small text on paper** (3:1). Use it as a fill, a dot, a rule, or display type of 48px and up. On ink it is fine as text.
- Text on a signal fill is always `on-signal` (ink), never white.
- Use at most one large signal field per screen: the marquee, a tile, or the contact band.
- Rhythm alternates paper → ink → paper → signal. Two ink blocks never touch.

## Typography

Two families, both on Google Fonts:

- **Bricolage Grotesque** (display and text), variable across `opsz` 12–96, `wdth` 75–100 and `wght` 200–800. Set `font-variation-settings: 'opsz' 96` on anything over 40px and `'opsz' 14` on body text.
- **JetBrains Mono** for labels and data: 12px, uppercase, +0.02em.

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,200..800&family=JetBrains+Mono:wght@400;500;700&display=swap">
```

Display sizes are tight: line-height 0.8–0.92 and letter-spacing −0.045 to −0.065em. Interactive type animates its weight. The wordmark goes from 300 to 800 under the cursor and its neighbours swell to 560.

## Layout

- 12-column grid, max width 1360px, 24px gutters (`space-5`), 40px page margins (`space-7`), 20px on phones.
- Section header: number in columns 1–2, title in 3–9, aside in 10–12. On phones they stack.
- Section padding is `space-10` (128px), or `space-9` (80px) on phones. Header to content is `space-8`.
- Lists before grids. Work is a list of large rows, not a card grid. Use a bento only for small live widgets.
- Hairlines (`line`) separate. Shadows appear only on floating panels.

## Motion

| Token | Value | For |
| --- | --- | --- |
| `duration-fast` | 200ms | colour swaps |
| `duration-base` | 350ms | arrows, lifts |
| `duration-slow` | 600ms | sheets, sliding titles |
| `ease-out` | cubic-bezier(.2,.8,.2,1) | everything |
| `ease-swap` | cubic-bezier(.75,0,.25,1) | the ticker |

Patterns: letters rise in, staggered 70ms, on load. Sections fade up as they scroll in (`.sg-rv`, scroll-driven, no JS). A 2px signal progress line fills the nav as the page scrolls. Hovering a row slides its title 28px and turns it signal while the other rows dim to 32%. Arrows rotate −45° to point out. The marquee pauses on hover. The status dot pulses. Everything stops under `prefers-reduced-motion`.

## Iconography

Inline SVG only, 14–20px, stroke 1.5–1.8, round caps and joins, drawn in `currentColor`. The set is small: arrow right, arrow up-right, plus, close, search, download. The marquee separator is an eight-point asterisk drawn at stroke 3. There's no logo: the brand mark is the typeset name with a signal full stop, `Aela.`

## Accessibility

- Every interactive thing is a real `<a>` or `<button>`, at least 44px tall on touch.
- Focus ring: 2px `signal`, 3px offset, always visible.
- The rotating ticker is `aria-hidden` and has a screen-reader sentence beside it. The giant wordmark is decorative, so the real name lives in the `<h1>`.
- Overlays (sheet, palette) are `role="dialog" aria-modal="true"`, close on Esc, and move focus to their first control.

## Using it

1. Load the Google Fonts link above, then `tokens.css`, then `components/bundle.css`.
2. Put `class="sg"` on the page wrapper. Inside it, every class is prefixed `sg-`.
3. Put `data-theme="dark"` on any block that should invert.
4. This system is CSS-only. Behaviour such as the ask console, palette filtering and the work-row hover preview is yours to wire, and each component card says which state it expects.

## Components

Actions: Button, Chip. Navigation: IndexNav, CommandPalette, Footer. Identity: Wordmark, Marquee. Layout: SectionHeader, Bento, Rows, Prose, Timeline. Content: WorkList, ArtTile, Readout, StatusPill. Overlays: Sheet. Conversation: AskConsole.
