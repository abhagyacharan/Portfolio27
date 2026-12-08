# 0015. The home prompt opens the room with React's `<ViewTransition>`

- Status: superseded by 0017
- Date: 2026-12-08

## Context
Phase 6 removed the room from home. A full-width "Step into the room" cell should open "the box":
grow into the full-screen room at `/room`, with Back returning home, without loading three.js on
home and without a dependency.

## Decision
`RoomPrompt` and the `/room` page share a `<ViewTransition name="room-stage">` (React 19.3, supported
by Next 16.5 with no config). The prompt is a real `<Link href="/room" prefetch
transitionTypes={['room-open']}>`, so only this navigation morphs; CSS in `globals.css` grows the
group from the cell to the viewport over 600 ms.

## Alternatives considered
- **Embedding the room in home and expanding it in place**: loads three.js on every home visit.
- **Manual `document.startViewTransition` around `router.push`**: works, but fights React's
  transition timing; the built-in component handles it.
- **A JS animation library (FLIP)**: a dependency for one transition.

## Consequences
Without the API or with reduced motion the swap is instant; without JS it is a plain link. The morph
needs `/room` prefetched, which happens in production only.
