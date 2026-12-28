# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Recruiters and hiring managers**, usually skimming on a laptop or phone between other tabs. They
  need name, role, work, projects and contact within five seconds, with no interaction.
- **Other developers and curious visitors** who came from a link or a profile. They have time to
  scroll the whole page, try the demos and read a project page.

## Product Purpose

The personal portfolio of Aela Bhagya Charan, a full-stack developer in Hyderabad. It proves craft
and gets the owner contacted for work. Success: a recruiter can act on it in seconds, and a curious
visitor remembers it ("the one where the pieces fly into the apps").

## Positioning

A portfolio that shows its work working: one detail from each app floats around the name, then flies
into the app it came from, where you can use it. Life is the owner's real photographs and hobbies.
Live details are real: the latest public commit, what is playing. The text is always enough on its own.

## Operating Context

- Two tabs: Work (`/`) and Life (`/life`). Subpages: project detail, ride and trip detail, 404.
- Read on a laptop at desk width and on phones (375 px). Keyboard users and reduced-motion users are
  real visitors.
- Content is edited as MDX and JSON files in `content/`; there is no CMS.

## Capabilities and Constraints

- Next.js App Router, Tailwind 4 with CSS-variable tokens (`src/styles/tokens.css`), no 3D and
  no animation library. Self-hosted Docker behind a Cloudflare Tunnel.
- Every live source has a fallback; the site never shows an error because an outside API is down.
- No tracking scripts, no third-party cookies. Strava data: public activities only, routes trimmed.
- Words come from `content/`, never hard-coded in components.

## Brand Commitments

- Personality: **clean, playful, exact**. It says small details matter, so the small details are right.
- Paper and ink, with a little blue (Work) and orange (Life); every other colour belongs to a piece of work. Dark
  until someone picks light. Details in `DESIGN.md`.
- Type: Host Grotesk. Trackr's demo keeps Trackr's own face.
- Clean first: the owner turned down a 3D version. Not a copy of any other portfolio's layout, palette or wording.

## Evidence on Hand

- Real: name, role, location, the work history, the resume, five projects with write-ups (Ledge, Trackr, this portfolio,
  Mockr, CalorEase), four trips and rides with the owner's own photos, the albums, the hobbies.
- Live: a year of contributions and the latest public commits (GitHub), and the music (ListenBrainz). Strava is built and off.
- Coming soon: the health insurance RAG, shown as such.
- Drawn, not photographed: the app demos on Work, after the real apps. Real screenshots are on the project pages.
- Do not invent metrics, testimonials, clients or numbers.

## Product Principles

1. The text works alone. Nothing is reachable only through an animation or a demo.
2. Five seconds to the essentials: name, role, work, contact are above the fold, no interaction.
3. Live means real. Show actual data or an honest fallback, never fake liveliness.
4. Motion has a reason. Things start and end where they belong.
5. Numbers in the demos come from the apps' demo accounts or are made up for the demo. Never present
   them as real use.

## Accessibility & Inclusion

WCAG AA text contrast. The floating parts are
decoration to assistive tech; the demos they land in are ordinary buttons. All motion respects `prefers-reduced-motion`.
