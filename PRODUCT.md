# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Recruiters and hiring managers**, usually skimming on a laptop or phone between other tabs. They
  need name, role, work, projects and contact within five seconds, with no interaction.
- **Other developers and curious visitors** who came from a link or a profile. They have time to
  click around the room and read a project page.

## Product Purpose

The personal portfolio of Aela Bhagya Charan, a full-stack developer in Hyderabad. It proves craft
and gets the owner contacted for work. Success: a recruiter can act on it in seconds, and a curious
visitor remembers it ("oh, that room is live").

## Positioning

A plain, fast text site with a small live 3D room beside it. The room is the owner's actual room and
reflects real data: the time in Hyderabad, the latest public commit, music on repeat, Strava runs,
walks and rides. The text is always enough on its own; the room is the extra.

## Operating Context

- Home `/` is text column + room. Subpages: Projects, project detail, Moves, Music, Now, About, 404.
- Read on a laptop at desk width and on phones (375 px). Keyboard users and reduced-motion users are
  real visitors.
- Content is edited as MDX and JSON files in `content/`; there is no CMS.

## Capabilities and Constraints

- Next.js App Router, Tailwind 4 with CSS-variable tokens (`src/styles/tokens.css`), React Three Fiber
  for the room (phase 2). Self-hosted Docker behind a Cloudflare Tunnel.
- Every live source has a fallback; the site never shows an error because an outside API is down.
- No tracking scripts, no third-party cookies. Strava data: public activities only, routes trimmed.
- Words come from `content/`, never hard-coded in components.

## Brand Commitments

- Personality: **bold, precise, edited**. Reference bar: Linear and Vercel precision, with the owner's
  Signal design system (`docs/design/signal/`, ADR 0012) as the source of truth for type, colour and
  motion.
- A mostly white page (`#fbfbf9`) divided into boxes by dashed hairlines: a centred frame with dashed
  side rules, full-bleed dashed rules between sections, square cells, grey bands (`#f1f1ee`) for
  rhythm. Ink `#0f0f0e` for text, muted `#5e5e5a` for secondary text.
- Two accents with separate jobs: one saturated blue field (`#0b63ce`) per page as a background block,
  and Signal orange (`#ff4a1c`) only for small meaningful marks (scroll progress, the status pulse,
  focus, the brand full stop, a hovered display title). Orange is never small text on paper and never
  on the field.
- Type: Bricolage Grotesque variable for everything (one light, narrow word per heading instead of a
  serif accent), JetBrains Mono for labels and data only where they carry meaning.
- The 3D room stays dark: its box uses Signal's ink theme, a deliberate inversion inside the white page.
  Glass appears only on the room's overlays.
- Developer craft, not a game. Not a copy of any other portfolio's layout, palette or wording.

## Evidence on Hand

- Real: name, role, location, Accenture work, projects Mockr and Calorease (`content/projects/`),
  this portfolio as a project, links in `content/site.json`.
- Placeholder until phase 5: Now lines, About story, music list, a third project, résumé PDF,
  screenshots. Strava, GitHub and ListenBrainz data arrive in phase 4. Do not invent metrics, testimonials,
  clients or numbers.

## Product Principles

1. The text works alone. Nothing is reachable only through the room.
2. Five seconds to the essentials: name, role, work, contact are above the fold, no interaction.
3. Live means real. Show actual data or an honest fallback, never fake liveliness.
4. Restraint is the craft. One field per page, orange only where it means something, motion with a
   reason.

## Accessibility & Inclusion

WCAG AA text contrast. Every clickable room object has a real `<button>`. Panels and the terminal
work by keyboard, with focus moved in and restored. All motion respects `prefers-reduced-motion`.
