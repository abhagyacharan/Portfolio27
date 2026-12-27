# 0012. Signal design system on a dashed box grid for the text site

- Status: superseded by 0024
- Date: 2026-12-07

## Context
Phase 1 carried the prototype's look onto the text pages: a dark, gradient-lit site with glass cards,
Geist and Instrument Serif. The owner then made a design system in Claude Design, **Signal** (paper,
ink and one orange signal; Bricolage Grotesque variable and JetBrains Mono; purposeful motion), and
saw a layout they liked on runeicons.com: a white page divided into boxes by dashed lines, with a
saturated blue used as the background of one block. They asked for both on the text site, with the
3D room left as it is.

## Decision
The text site uses Signal's tokens, type and motion, laid out on a dashed box grid:
- Near-white ground (`#fbfbf9`), Signal paper `#f1f1ee` for grey bands, ink `#0f0f0e` for text.
- Orange `#ff4a1c` stays Signal's small accent (progress line, status pulse, focus ring, hovered
  work title). A blue field (`#0b63ce`) is the one large colour block per page.
- Dark blocks are Signal's ink theme (`data-theme="dark"`); the room's box uses it, so the room keeps
  its dark look.
- Fonts through `next/font/google` (self-hosted at build; no runtime request to Google).
- Signal is ported into React components and Tailwind utilities, not loaded as its CSS bundle.
The source files are kept in `docs/design/signal/` for reference.

## Alternatives considered
- **Keep the dark site**: matches the room, but the owner asked for a white site and a new system.
- **Pure Signal (orange as the only accent, paper ground)**: closest to the system, but drops the blue
  background blocks the owner liked; the field token can still be set to the signal colour.
- **Load `bundle.css` with its `sg-` classes**: fastest, but two styling systems would live side by
  side and fight Tailwind's tokens.

## Consequences
- PRODUCT.md's brand commitments change (white, Signal, dashed grid); the old dark tokens remain only
  inside the room's ink theme.
- The serif-italic accent word becomes Signal's light, narrow word; the content schema is unchanged.
- The room (dark) sits as a dark box inside a white page: a deliberate inversion, not a mismatch.
