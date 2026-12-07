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

## Engineering
- **Automatic deploys**: GitHub Actions builds the arm64 image, pushes to GHCR, and the server pulls it.
- **Uptime check** pinging `/api/health` from the home server.
- **Privacy-friendly analytics** (self-hosted Umami or similar) if I ever want to know who visits.
