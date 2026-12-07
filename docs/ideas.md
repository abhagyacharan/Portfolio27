# Ideas (parked)

Things worth doing some day, but not now. One line each, plus why it's interesting. When one gets
picked up, move it into the PRD (and an ADR if it needs a decision) and delete it here.

## Room
- **Walk mode** on `/room`: an original low-poly character, click-to-walk + WASD, "E" to open an
  object. The playful layer for people who want it.
- **Weather in the window** from a Hyderabad weather API: rain on the glass when it's raining at home.
- **Visitors in the room right now** counter: small and social, but needs a realtime connection.
- **Games panel** from the gaming desk's controller or right monitor (PRD Q3).
- **Bike or helmet as Blender models** if the primitive versions look too simple (ADR 0006).
- **Sound**: soft room tone and a record crackle, off by default.

## Content
- **Writing / notes** section once there are a few posts.
- **Photo pages per trip** under Moves (ride + photos together).
- **Polaroid wall** in the room for photos (PRD Q2): parked in phase 2 (spec D1) until there are
  enough photos to fill it.

## Engineering
- **Automatic deploys**: GitHub Actions builds the arm64 image, pushes to GHCR, and the server pulls it.
- **Uptime check** pinging `/api/health` from the home server.
- **Privacy-friendly analytics** (self-hosted Umami or similar) if I ever want to know who visits.
- **`noindex` on staging**: staging is public through the tunnel; block indexing unless `SITE_URL` is
  the production host. (From the phase 1 review.)
- **`SITE_URL` as a Docker build arg** before the OG image lands (phase 5): `metadataBase` is fixed
  at build time, unlike the sitemap and robots, which read it at runtime.
- **Stricter content schemas**: `.strict()` frontmatter so typos fail, slug checks on file names.
- **Playwright against the standalone server** (`node .next/standalone/server.js`) so e2e tests what
  ships, and no reuse of a running dev server.
- **Shadow budget pass**: most room primitives cast shadows by default; on real hardware, check the
  frame time and turn casting off for small parts. (From the phase 2 review.)
- **Drop `@react-three/drei`** if nothing in phases 3–5 ends up using it (installed in phase 2, unused).
- **Ask console / command palette** from the Signal design system, as a site-wide entry point.
  (Parked in the design refresh, phase 2.5.)
- **Glowing materials per look**: dim the screens, neon and RGB strip a little by day (an emissive
  factor in the look presets). Phase 3 changes only the lights, so glows read the same at noon and
  at night.
- **Respect `Retry-After` / `x-ratelimit-reset`** in the live-data backoff instead of a flat 5 minutes,
  and roll the "this year" totals over at New Year without waiting for a Strava refetch (phase 4
  review).
