# 0016. GSAP for the hover preview and the room zoom

- Status: accepted (supersedes 0014)
- Date: 2026-12-09

## Context
ADR 0014 rebuilt the hover preview with an in-house tween to avoid a dependency. The owner tried it
and found it less smooth than the reference ("just use that GSAP animation library and make it
smooth"). Phase 7 also needs a FLIP zoom of the room from a cell to the full screen and back, with
transform and clip-path tweened together, interruptible, and eased like the reference site.

## Decision
Add `gsap` (owner-approved). The hover preview uses `gsap.quickTo` for the cursor follow and tweens
for scale and the cover strip, inside one `gsap.context` reverted on unmount. The room stage loads
gsap with a dynamic import, so pages that never open the room or hover a project do not pay for it
up front. `src/lib/motion/` (the in-house tween) is deleted.

## Alternatives considered
- **Keep the in-house tween**: the owner judged it not smooth enough.
- **Motion (framer-motion)**: springs and layout animations, but the FLIP with clip-path is simpler
  to control in gsap, and the reference effect is a gsap effect.
- **The Web Animations API alone**: fine for the zoom, but quickTo's retargeting for the cursor
  follow would have to be rebuilt again.

## Consequences
About 25 KB gzip, loaded on demand. One animation library for the site's two signature motions.
