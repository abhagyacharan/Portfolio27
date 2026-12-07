# Portfolio27: product requirements (PRD)

Status: approved direction; open questions in §12
Owner: Aela Bhagya Charan
Last updated: 2026-12-07
Prototype: `prototype/index.html` (one-file Three.js proof of the room and panels)
Related: [architecture.md](architecture.md) (how it's built) · [adr/](adr/) (decisions) · [ideas.md](ideas.md) (parked)

---

## 1. What we are building

A personal portfolio for a full-stack developer. It has two parts that work together:

- **The site**: normal, fast, readable pages with everything a recruiter needs (about, work, projects,
  contact) plus the personal side (rides and runs, music, photos, now).
- **The live room**: a small 3D room on the home page. Each object in it opens a section, and the
  room reflects real things: the time in Hyderabad, my latest GitHub commit, what I'm listening to,
  how far I've run or ridden.

The room is the reason people remember the site. The text is the reason they can use it. Nothing is
only reachable through the room.

### Goals

1. A recruiter gets name, role, work, projects and contact within 5 seconds, with no interaction.
2. A curious visitor finds the room, clicks around, and says "oh, that's live".
3. Updating content is editing one file and pushing. No CMS, no database for content.
4. It reads as developer craft, not a game.

### Non-goals (for v1)

- Walk mode with a character (planned later, §9).
- A blog or writing section, and speaking or community sections. Add them only when there is content.
- A CMS, comments, analytics dashboards, a contact form backend.
- Copying any other portfolio's layout, palette, wording or room. The inspiration is the format
  (a room portfolio with a plain version), which is a common pattern, not one person's site.

---

## 2. Stack (summary)

One Next.js app (TypeScript, Tailwind, React Three Fiber for the room) in a Docker container,
self-hosted on an Oracle Cloud ARM VM and served through a Cloudflare Tunnel, with the home server as staging. Content lives in
MDX and JSON files. A single SQLite file caches live data and stores the Strava token. No Postgres, no
Redis, no CMS, no cron.

The full stack table, the system diagram and the reasons are in [architecture.md](architecture.md);
each decision has an ADR in [adr/](adr/).

---

## 3. Site map

| Route | What it is |
|---|---|
| `/` | Home: text column + live room side by side (desktop); text first, room below (phone) |
| `/projects` | All projects |
| `/projects/[slug]` | One project: problem, what I built, stack, screenshots, links |
| `/moves` | Rides, runs and walks: totals, recent activities, route map (§6.3) |
| `/music` | What's playing and what's on repeat (§6.2) |
| `/photos` | Photo grid, if there are photos (open question Q2) |
| `/now` | What I'm building, learning, reading, looking for. Dated. |
| `/about` | Longer story: background, education, what I care about, résumé link |
| `/room` | The room fullscreen, no text column. Later the home of walk mode. |

Every room panel ends with a "See all →" link to its page. Every page has a small "In the room: the
bike →" link back, which opens `/` with that object focused (`/?focus=bike`).

---

## 4. Home page

### 4.1 Text column (layer 1)

Carried over from the prototype, in this order:

1. Name (`Aela` in the italic serif, `Bhagya Charan` in the sans), role, location
2. Status line: "Currently: …" (from `content/now.mdx`, first line)
3. About: two sentences
4. Work: Accenture row (and later roles)
5. Selected projects: 3 rows, each linking to its project page
6. Off the clock: buttons for Moves, Music, Photos, Now. Each opens its room panel.
7. Education
8. Links: Get in touch (mailto), Résumé (PDF), GitHub, LinkedIn, X

It renders as plain server HTML before any 3D code loads.

### 4.2 The room (layer 2)

Right side on desktop, below the text on phones. Loads after the text, fades in. While loading, a
static image of the room (a pre-rendered PNG) sits in its place so nothing jumps.

**Interaction (as in the prototype):**
- Hover an object: it lifts slightly, gets a faint teal tint, and its label shows.
- Click it (or its pulsing dot, which is a real `<button>`): the camera eases in so the object sits
  left of centre, and a glass panel slides in from the right (a bottom sheet on phones).
- Esc, the close button, or clicking empty space closes the panel and eases the camera back.
- Gentle parallax follows the mouse. Off with `prefers-reduced-motion`.
- A hint at the bottom, "Click anything with a glowing dot, or press / for the terminal", fades after
  the first interaction.

---

## 5. The room

Dark, cosy, gradient-lit, as in the prototype. Lived-in rather than staged: things lying around.

### 5.1 Objects

| Object | Opens | Live? |
|---|---|---|
| **Gaming desk**: two monitors, RGB strip under the desk, headset, keyboard, mouse, chair. On the wall above it, my **helmet on a wall-mounted holder**: white full-face helmet with a smoked black visor | Projects and work | Left monitor: latest commit (§6.1). Right monitor: a game scene or my editor. Clicking the left monitor opens the terminal (§5.3). |
| **Bike** leaning on the wall, **running shoes** on the floor, **wall map** with pinned routes | Moves | Totals and the latest activity (§6.3); pins on the map are real routes |
| **Record player** with speakers | Music | Spinning record shows the current or last track (§6.2) |
| **Corkboard** with sticky notes | Now | Notes are the lines in `content/now.mdx` |
| **Window** | Not a panel; shows the sky | Sky and room lighting follow Hyderabad time (§5.2) |
| **Polaroid wall** (if Q2 is yes) | Photos | No |
| **Shelf**: Accenture lanyard, framed degree, books, small things | About | No |

Background props, not clickable: rug, plants, beanbag, a jacket on the chair, a water bottle,
headphones on the desk, a hoodie on the floor, a few cables.
Ambient life: dust in the window light, the record spinning, monitor glow, the neon "hello, world"
sign flickering now and then, the RGB strip slowly cycling.

### 5.2 Time of day

Lighting follows the current time in Asia/Kolkata, worked out in the browser:

| Time (IST) | Sky in the window | Room light |
|---|---|---|
| 06:00–10:00 | Pale teal to soft gold | Cool daylight from the window |
| 10:00–16:30 | Bright teal to blue | Strongest window light, lamp off |
| 16:30–19:00 | Orange to magenta to blue | Warm low sun, long shadows, lamp turns on |
| 19:00–06:00 | Deep blue, stars, moon | Night look from the prototype: lamp, monitors, neon |

Transitions blend over the boundary minutes. A small corner label says "6:42 pm in Hyderabad".
A toggle in the room's corner lets visitors cycle through the four looks.

### 5.3 Terminal

Opens by clicking the left monitor, pressing `/`, or with the terminal button in the room corner. It
is a glass overlay with a prompt, not a real shell. It shows the hint
`try: ls · open projects · now · help`.

| Command | Does |
|---|---|
| `help` | Lists commands |
| `ls` | Lists sections: `projects/ moves/ music/ now/ about/ photos/` |
| `ls projects` | Lists project slugs with one-liners |
| `open <section or project>` | Opens that panel (focuses the object) or project page |
| `cat now` / `now` | Prints the now lines |
| `whoami` | Two-line intro |
| `git log` | The last 5 public commits (from §6.1) |
| `play` | Shows the current or last track |
| `stats` | Moves totals |
| `contact` | Email and links |
| `clear`, `exit` | As expected |

Tab completes, up and down arrows walk history, and an unknown command suggests the closest one.
Fully keyboard-usable; output is announced to screen readers through a live region.

---

## 6. Live data

All live data is fetched on the server, cached, and has a fallback, so the room never looks broken.
If a source is down or not set up, the object shows its static version and the panel shows the last
good value with its date, or hides that part.

### 6.1 GitHub: latest commit

- Source: GitHub REST API, public events for my user (a fine-grained token with no extra scopes, to
  raise the rate limit). Cached for 10 minutes.
- Shows: repo name, first line of the commit message, time ago.
- **On the monitor:** the monitor is small, so it shows only big type: the repo name and "2h ago" on
  one line, and the message cut to about 28 characters on the next. When the desk is focused (the
  camera zooms in) it is readable. The full message is in the desk panel and in `git log`.
- Private repos are never shown.

### 6.2 Music: YouTube Music

YouTube Music has no official API for what I'm listening to. Two levels:

1. **v1, curated:** `content/music.json` lists albums and tracks on repeat (title, artist, cover image,
   YouTube Music link). The record shows the first one. Covers come from YouTube Music links.
2. **Optional live:** scrobble YouTube Music to Last.fm (the Web Scrobbler browser extension supports
   YouTube Music), then read Last.fm's recent-tracks API, which marks a track that is playing now.
   Cached for 1 minute. The record shows "Now playing" or "Last played · 3h ago". This only covers
   listening that is scrobbled (for example on desktop), so the panel always shows the curated list too.

### 6.3 Moves: Strava

I've started running, walking and jogging, as well as riding.

- Source: Strava API with my own API app and a refresh token (scope `activity:read_all`). Access
  tokens expire after six hours and a refresh can hand back a new refresh token that replaces the old
  one, so the newest token is stored in the app's SQLite file, not in an env var.
- Refreshed at most once an hour, when someone visits and the cache is older than that: totals for
  runs, rides and walks (this year, all time), and the last 10 activities (type, distance, time, date,
  summary route line). Results are cached in SQLite; pages read the cache.
- **Panel and `/moves`:** totals by type, the latest activity ("5.2 km run · yesterday"), a small
  route map, and personal bests if I want them.
- **Privacy:** only activities visible to Everyone are shown. Route lines are trimmed by about 500 m
  at both ends so start and finish (home) are never visible. No live location.
- Strava attribution follows their brand guidelines ("Powered by Strava" where the data appears), and
  nothing suggests Strava made or sponsors the site. Check the current API agreement before launch.
- The wall map pins and the bike tag ("312 km this year") come from the same cache.

---

## 7. Look and feel

Changed in phase 2.5 (ADR 0012): the text site uses the owner's **Signal** design system on a white
page divided into boxes by dashed lines; the room keeps the prototype's dark, gradient-lit look on an
ink box. Details: `docs/specs/phase-2.5-design-refresh.md` and `DESIGN.md`.

- **Colours:** ground `#fbfbf9`, grey bands `#f1f1ee`, ink `#0f0f0e`, muted `#5e5e5a`, hairlines at 14%
  ink. One blue field `#0b63ce` per page; Signal orange `#ff4a1c` for small accents only. The room's
  ink theme keeps the old dark palette (teal `#2ee6c5`, blue glows).
- **Layout:** a centred frame with dashed side rules, full-bleed dashed rules between sections, square
  cells inside; the home keeps text column + room.
- **Type:** Bricolage Grotesque variable (one light, narrow word per heading), JetBrains Mono for labels,
  data and the terminal.
- **Motion:** Signal's tokens (200/350/600 ms, `cubic-bezier(.2,.8,.2,1)`): rising titles, scroll
  reveals, a scroll progress line, row hovers. Nothing moves without a reason. Everything respects
  `prefers-reduced-motion`.
- **Glass:** only on the room's overlays (panels, hint, terminal).

---

## 8. Quality bar

- **Hosting:** self-hosted (see §2). The site must run from one `docker compose up -d` and survive
  a restart with no manual steps.
- **Speed:** the text column and subpages are server-rendered HTML. The 3D code loads only on `/` and
  `/room`, after the text, and is code-split. Goal: Lighthouse performance 90+ on the subpages; the
  home page's text visible in under 1 s on a fast connection.
- **Phones:** a real phone test before launch. The room works by tap; the panel is a bottom sheet;
  parallax is off for touch.
- **Accessibility:** every room object has a real button; the terminal and panels work by keyboard;
  focus moves into a panel and back to the opener on close; WCAG AA contrast for text.
- **No WebGL:** if WebGL is unavailable, the pre-rendered room image shows with clickable labels over
  it, and everything else works.
- **SEO and sharing:** page titles and descriptions, an Open Graph image (a render of the room),
  sitemap.

---

## 9. Later (not v1)

- **Walk mode** on `/room`: an original low-poly character, click-to-walk and WASD, "E" near an object
  to open it.
- Weather in the window from a Hyderabad weather API.
- A "visitors in the room right now" counter.
- Games section if I want the gaming desk to open something of its own.

---

## 10. Content I need to provide

| Content | File | Needed for |
|---|---|---|
| 3–5 projects: name, one-liner, problem, what I built, stack, links, 1–3 screenshots | `content/projects/*.mdx` | Desk panel, `/projects` |
| Now lines: building, learning, reading, looking for | `content/now.mdx` | Corkboard, status line, `/now` |
| About: a short story, education, what I care about | `content/about.mdx` | `/about`, shelf |
| Music on repeat: 6–10 albums or tracks | `content/music.json` | Record player, `/music` |
| Photos (if Q2 is yes) | `public/photos/` + `content/photos.json` | `/photos` |
| Links: email, GitHub, LinkedIn, X, résumé PDF | `content/site.json`, `public/resume.pdf` | Everywhere |
| Accounts set up: GitHub token, Strava API app + refresh token, optional Last.fm API key + Web Scrobbler | `.env.local` / server env file | Live data |

---

## 11. Build stages

Each stage leaves a working, deployable site.

1. **Foundation:** Next.js app, tokens, fonts, layout, content files, home text column, subpages with
   placeholder content, Docker image, deploy to the home server (staging).
2. **The room:** port the prototype to React Three Fiber; the new objects (gaming desk, bike and map,
   shoes); panels; hotspots; `?focus=`; reduced motion and no-WebGL fallback.
3. **Live room:** time-of-day lighting; terminal.
4. **Live data:** GitHub commit; Strava (SQLite cache and token, privacy trimming); music (curated, then optional
   Last.fm).
5. **Polish and launch:** real content, phone test, Lighthouse, OG image, production deploy on the
   Oracle VM, domain.

Each stage gets its own detailed spec and build plan in `docs/specs/phase-<n>-<name>.md`, written by
the build-feature workflow when the stage starts. Progress and time taken go in
[build-log.md](build-log.md).

---

## 12. Open questions

- **Q1. Domain:** do you have one, or should we pick one?
- **Q2. Photos:** do you have enough photos for a photo section, or should travel and ride photos
  live inside Moves?
- **Q3. Gaming:** should the gaming desk only set the mood, or should the controller or right monitor
  open a "games I play" panel?
- **Q4. Strava:** do you log runs, walks and rides there already, and are they public?
- **Q5. Live music:** is curated enough for v1, with Last.fm scrobbling added later?
- ~~**Q6. Oracle VM:** how is the other app exposed?~~ Answered: through a Cloudflare Tunnel. The
  portfolio uses the same tunnel (ADR 0010).
