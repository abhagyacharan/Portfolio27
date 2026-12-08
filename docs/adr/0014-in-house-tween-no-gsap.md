# 0014. The hover preview uses an in-house tween, not gsap

- Status: superseded by 0016
- Date: 2026-12-08

## Context
The owner wanted a project hover effect like obsidianui's hover-img: a cover image that follows the
cursor with a smooth lag, scales in and out, and slides to the next project's image. The reference
uses gsap (`quickTo` with 0.4 s `power3.out`), which is not in the stack. The owner approved adding
gsap only if an in-house version could not match its smoothness.

## Decision
A small pure tween module (`src/lib/motion/tween.ts`) reproduces `quickTo` semantics: each pointer
move starts a new tween from the current animated value to the pointer, with the same durations and
eases (`power3.out` follow, `power2.out` scale and slide). One `requestAnimationFrame` loop runs only
while something moves and writes `transform` straight to the element, with no React state per frame.

## Alternatives considered
- **gsap**: the reference, about 25 KB gzip for one effect, a new dependency.
- **Motion (framer-motion)**: springs feel different from the reference and it is also not in the
  stack.
- **CSS transitions on `transform`**: retargeting mid-transition jumps; no smooth follow.

## Consequences
No new dependency. The tween is unit-tested (retargeting continues from the current value, settles
exactly). If later effects need timelines or scroll-driven sequencing, revisit gsap.
