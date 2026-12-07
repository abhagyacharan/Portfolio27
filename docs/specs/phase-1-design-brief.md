# Phase 1 design brief (for Claude Design)

Use: paste the prompt below into Claude Design, and attach a screenshot of the prototype
(`prototype/index.html`, desktop width, with the projects panel open). Bring the designs back as
screenshots or exported HTML/CSS; wp3 implements them. Only the subpages need designing. The home page
already exists in the prototype.

---

## Prompt

I'm designing the subpages of my personal portfolio. I'm a full-stack developer in Hyderabad who
builds AI-first products. The home page already exists (screenshot attached): a dark page with a text
column on the left and an interactive 3D room on the right. Each object in the room opens a frosted
glass panel. The subpages must feel like the same site: calm, dark, gradient-lit, glassy, very
readable, with no clutter.

**Design system (use exactly):**
- Background `#06080c`, with two large soft radial gradients: teal `rgba(46,230,197,.14)` top-right
  and blue `rgba(59,130,255,.12)` bottom-left.
- Text `#e9eef3`, muted `#93a0b0`, dim `#5d6878`, hairlines `rgba(255,255,255,.08)`.
- Accents: teal `#2ee6c5` (primary) and blue `#3b82ff`. Use them sparingly.
- Glass surfaces: dark translucent fill (`rgba(16,22,32,.78)` → `rgba(10,14,20,.82)`), 20px backdrop
  blur, 1px border `rgba(255,255,255,.1)`, radius 18px for panels and 12px for cards, soft large shadow.
- Type: **Geist** for text (15px body, line-height 1.6), **Geist Mono** for small uppercase
  letter-spaced labels (11px, tracking .14em, dim colour), **Instrument Serif italic** only as an
  accent. One word per heading at most, for example "Things I've *built*". My name is written with
  "*Aela*" in Instrument Serif italic and "Bhagya Charan" in Geist.
- Tags: small, rounded 6px, teal-tinted background `rgba(46,230,197,.08)`, text `#9fe9d9`.
- Buttons and links: pill-shaped; a solid light one (`#e9eef3` fill, dark text) for the main action,
  outline pills for the rest.
- Motion is subtle (200ms hovers; a card shifts or brightens slightly). No bouncy effects.

**Shared chrome on every subpage:** a slim top bar with my name on the left (links home), page links
(Projects, Moves, Music, Now, About), and "Step into the room ↗" on the right. A quiet footer with
links (GitHub, LinkedIn, X, Email, Résumé) and "© 2026". Content sits in a readable column (about
680px; wider for grids). On phones, the nav collapses to a simple menu.

**Pages to design (desktop 1440px and phone 390px for each):**

1. **Projects:** heading, one line of intro, then a grid or list of project cards: title, one-liner,
   stack tags, year, and an arrow. 3–5 real projects plus one dimmed dashed "placeholder" card. Example
   projects: *Mockr* (AI mock-interview platform; React, FastAPI, PostgreSQL, LangChain; 2025) and
   *CalorEase* (food recognition and nutrition insights; Django, TensorFlow, Groq; 2024).
2. **Project detail:** title, one-liner, stack tags, GitHub/Live links, a hero screenshot area, then a
   long-form write-up (problem, what I built, what I learned) with good typography: headings, lists,
   inline code, an image with caption.
3. **Moves:** runs, walks and rides (data from Strava later). Show the empty state now ("Live from
   Strava soon") *and* the future full state: totals by type (km this year, all time), the latest
   activity ("5.2 km run · yesterday"), a list of recent activities, and route shapes drawn as thin
   teal lines on the dark background (just the shape of the route, no map tiles).
4. **Music:** "On repeat": a now-playing strip at the top (track, artist, a thin progress line), then
   a grid of album covers (use gradient tiles as stand-ins) with title and artist.
5. **Now:** a dated /now page: four labelled rows (Building, Learning, Reading, Looking for) and
   "Updated Dec 2026".
6. **About:** a longer personal story in a single column, an education row, a work row (Developer
   Intern, Accenture, Feb–Jun 2025), and a résumé button.
7. **404:** small, on-brand, with a link home. A touch of humour is fine.

**Avoid:** light backgrounds, bright saturated blocks, heavy borders, stock illustrations, emoji,
cards inside cards, more than two accent colours, generic SaaS-landing-page look.

---

## Notes for implementation (wp3)
- Map every design value onto the tokens in `src/styles/tokens.css`; don't introduce new hex colours
  unless a new token is added deliberately.
- The Moves "full state" is for phase 4; in phase 1 only the empty state is built.
