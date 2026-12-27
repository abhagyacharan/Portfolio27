# 0024. Loose parts, and no 3D

- Status: accepted
- Date: 2026-12-26

## Context
The owner asked for an all-out redesign with the same content and a free hand on everything else,
including dropping the 3D room. The first attempt made Work one long 3D motorcycle ride. The owner's
answer: not a fan of the 3D, "I just need a clean website design with good animations", at the level
of t3.codes without copying it. The site's own text says what it is about: the small details most
people skip.

## Decision
Each project has one detail people would recognise it by: Ledge's voice button, Trackr's plate
streak, Mockr's graded answer, a dish from CalorEase. Those details hang around the name at the
top of Work and, as the page scrolls, fly into the app they came from, where they work. Life does the
same with a photograph from each trip.

- Paper and ink, with two colours of the site's own: blue (what is current, what can be
  pressed) and orange (one word of a heading). Every other colour belongs to a piece of work. The first
  version had no colour of its own; the owner found the words too black and white and asked for the
  blue and orange of the live site. Five tokens turn it back.
- One typeface, Host Grotesk. (Trackr's own numbers keep Trackr's face, Big Shoulders.)
- **No animation library and no 3D.** The parts run on one small spring loop
  (`src/components/parts/LooseParts.tsx`, maths in `src/lib/loose.ts`) that only sets transforms and
  sleeps when nothing moves. Everything else is CSS, mostly scroll-driven animations.
- The page is complete without any of it: with no JavaScript, reduced motion or an older browser,
  every part is simply where it belongs.
- The room, its terminal, three.js, R3F, drei, zustand, gsap and the shadcn/ui leftovers are removed.
  `/room` redirects to `/` (temporarily, so the room can come back).

## Alternatives considered
- **The ride** (3D highway): built and turned down. Kept in a git stash on the owner's machine.
- **Restyle the site and keep the room**: two unrelated worlds, and all the 3D to maintain.
- **Screenshots or videos of the apps**: heavier, and they show the work instead of letting you try it.
- **A motion library**: the page needs one spring and one path; about 300 lines do it.

## Consequences
Supersedes 0006 (R3F), 0011 (shadcn/ui), 0012 (Signal), 0016 (gsap), 0017 and 0018 (the room). The
demos are drawings of the apps, so when an app's look changes, its part here has to be changed by hand.
CSS scroll-driven animation is not in every browser yet; where it is missing, those sections stand still.
