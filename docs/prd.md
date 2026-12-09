# Portfolio27: product requirements (PRD)

Status: approved direction; open questions in §12
Owner: Aela Bhagya Charan
Last updated: 2026-12-08 (phase 6: home as the about page, rides, light Signal room, terminal
shell; spec [phase-6](specs/phase-6-home-room-redesign.md))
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
| `/` | **Work** (phase 8, ADR 0021): intro with contact links, things I've built (project rows with the hover preview), path with the job descriptions, tools, what I believe, currently (links to `/now`). |
| `/projects/[slug]` | One project: problem, what I built, stack, screenshots, links. `/projects` redirects to `/#projects`. |
| `/life` | **Life**: rides and trips (rows like the projects, Strava below when it has data, §6.3), music (§6.2), off the clock. `/moves` and `/music` redirect here. |
| `/life/[slug]` | One ride or trip: the write-up, places and photos (which open in a viewer). `/moves/[slug]` redirects here. |
| `/now` | What I'm building, learning and looking for. Dated. Not in the nav; linked from Work and the footer. |
| `/room` | The room full-screen: no navbar or frame, a "Back to the page" button top right. It zooms out of the header's room button. `/about` redirects to `/`. |

Every room panel ends with a "See all →" link to its page. Every page has a small "In the room: the
motorcycle →" link back, which opens `/room` with that object focused (`/room?focus=bike`).

---

## 4. Home page

> Phase 8 (ADR 0021): home is now the **Work** tab. In order: intro (name, role, two lines, Email me · Resume · GitHub · LinkedIn), things I've built, path with the job descriptions, tools I build with, what I believe, currently. The room card is gone; the room opens from the header button. Personal sections moved to **Life** (`/life`). The notes below are history.

> Phase 7 changed this again: intro, then the About field (story, a career timeline from college to
> the Accenture internship to the current role, dashed on to "What's next?", and plain "Get in
> touch" and "Resume" links), then the room prompt as a photo of the room that zooms into the
> full-screen room in place (and back out into the same spot), then one half-and-half block
> (Selected projects | Off the clock: rides and albums), then the image footer ("Say hello.", links
> in a column, back to top). Work and Education are no longer separate sections. Every page shares
> one nav (`ABC.`, a sliding pill, "Step into my room" and a light/dark toggle). The site has a
> dark mode; the room keeps its own time-of-day light. The "In the room" links on subpages are
> gone, and Moves no longer shows ride totals. Spec: `docs/specs/phase-7-smooth-room.md`.

> Phase 6 changed this section: home is one column (intro, about on the blue field, work), then a
> "Step into my room" card whose thumbnail expands into the full-screen room, then short
> teasers (projects with a cursor-following cover preview, off the clock, education) and the footer
> with contact links. There are no hotspot dots or hint line; objects lift on hover and each keeps a
> keyboard-only button. The text below is the original v1 design, kept for history.

### 4.1 Text column (layer 1)

Carried over from the prototype, in this order:

1. Name (`Aela` in the italic serif, `Bhagya Charan` in the sans), role, location
2. Status line: "Currently: …" (from `content/now.mdx`, first line)
3. About: two sentences
4. Work: Accenture row (and later roles)
5. Selected projects: 3 rows, each linking to its project page
6. Off the clock: buttons for Moves, Music, Photos, Now. Each opens its room panel.
7. Education
8. Links: Get in touch (mailto), Resume (PDF), GitHub, LinkedIn, X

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

> Phase 6: the room is redrawn in the light Signal palette (paper walls, ink and blue objects, one
> orange accent), square overlays. The bicycle became a motorcycle (in the spirit of a Triumph Speed
> 400, no marks) on a one-lane road outside, with a helmet on its seat; the wall helmet, dust, neon
> sign and RGB strip are gone; the shelf has a brick-built F1 car on top and the camera inside;
> the keyboard has one soft colour. Night still dims towards ink.

Dark, cosy, gradient-lit, as in the prototype. Lived-in rather than staged: things lying around.

### 5.1 Objects

| Object | Opens | Live? |
|---|---|---|
| **Desk**: two monitors, headset, keyboard with one soft backlight, mouse, lamp, chair | Projects and work | Left monitor: latest commit (§6.1). Right monitor: a game scene or my editor. Clicking the left monitor opens the terminal (§5.3). |
| **Motorcycle** on a one-lane road outside the room, a full-face **helmet** and **riding gloves** on it; **running shoes** and the **wall map** inside | Moves | Latest rides; Strava totals and map routes when Strava has data (§6.3) |
| **Record player** with speakers | Music | Spinning record shows the current or last track (§6.2) |
| **Corkboard** with sticky notes | Now | Notes are the lines in `content/now.mdx` |
| **Window** | Not a panel; shows the sky | Sky and room lighting follow Hyderabad time (§5.2) |
| **Polaroid wall** (if Q2 is yes) | Photos | No |
| **Shelf**: Accenture lanyard, framed degree, a globe, books, a 3×3 puzzle cube, a retro rangefinder camera, and on top a brick-built F1 car and a brick-built Death Star (shapes only, no marks) | About (home) | No |

Background props, not clickable: rug, a plant, a pouf, headphones on the desk.
Ambient life: the record spinning, monitor glow, the lamp at night. (Phase 6 removed the dust, the
neon sign and the RGB strip.)

### 5.2 Time of day

Lighting follows the current time in Asia/Kolkata, worked out in the browser:

| Time (IST) | Sky in the window | Room light |
|---|---|---|
| 06:00–10:00 | Pale teal to soft gold | Cool daylight from the window |
| 10:00–16:30 | Bright teal to blue | Strongest window light, lamp off |
| 16:30–19:00 | Orange to magenta to blue | Warm low sun, long shadows, lamp turns on |
| 19:00–06:00 | Deep blue, stars, moon | Dims towards ink: lamp and monitors light the room |

Transitions blend over the boundary minutes. A small corner label says "6:42 pm in Hyderabad".
A toggle in the room's corner lets visitors cycle through the four looks.

### 5.3 Terminal

Opens by clicking the left monitor, pressing `/`, or with the terminal button in the room corner.

> Phase 6: it is now a small read-only shell over a virtual file tree built from content
> (`~/about.md`, `projects/`, `moves/rides/`, `music/`, `now.md`, `contact.md`…), with `ls`, `cd`,
> `pwd`, `cat`, `open`, `tree`, `echo`, `history`, `date`, `uname`, `man`, `git log`, `play`, path
> completion, "did you mean" and no hint line. Square window, the room blurred behind it. The table
> below is the original v1 command set.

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
2. **Optional live:** scrobble YouTube Music to ListenBrainz (Web Scrobbler on desktop, Pano
   Scrobbler on Android), then read ListenBrainz's public `playing-now` and `listens` API (no key;
   ADR 0019; Last.fm now needs a paid plan for API keys).
   The now-playing line updates itself every 15 s. The record shows "Now playing" or "Last
   played · 3h ago", with the album cover when MusicBrainz knows it. The albums become the most
   played of the month, with covers, once there are three (ADR 0020; covers from the Cover Art
   Archive, served by the site). This only covers
   listening that is scrobbled (for example on desktop), so the panel always shows the curated list too.

### 6.3 Moves: Strava

> Phase 6: Moves leads with motorcycle rides written up by hand (`content/rides/*.mdx`: places,
> distance, time, average speed, photos). Strava stays as a smaller section below, shown only when it
> has data.

I've started running, walking and jogging, as well as riding.

- Source: Strava API with my own API app and a refresh token (scope `activity:read_all`). Access
  tokens expire after six hours and a refresh can hand back a new refresh token that replaces the old
  one, so the newest token is stored in the app's SQLite file, not in an env var.
- Refreshed at most once an hour, when someone visits and the cache is older than that: totals for
  runs, rides and walks (this year, all time), and the last 10 activities (type, distance, time, date,
  summary route line). Results are cached in SQLite; pages read the cache.
- **Panel and `/life`:** totals by type, the latest activity ("5.2 km run · yesterday"), a small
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
| About: a short story, education, what I care about | `content/about.mdx` | Home, shelf |
| Rides: write-ups, numbers, photos | `content/rides/*.mdx`, `public/rides/<slug>/` | `/life`, motorcycle panel |
| Project cover screenshots | `public/projects/<slug>/` | Project hover preview |
| Music on repeat: 6–10 albums or tracks | `content/music.json` | Record player, `/life` |
| Photos (if Q2 is yes) | `public/photos/` + `content/photos.json` | `/photos` |
| Links: email, GitHub, LinkedIn, X, resume PDF | `content/site.json`, `public/resume.pdf` | Everywhere |
| Accounts set up: GitHub token, Strava API app + refresh token, optional ListenBrainz account + Web Scrobbler or Pano Scrobbler | `.env.local` / server env file | Live data |

---

## 11. Build stages

Each stage leaves a working, deployable site.

1. **Foundation:** Next.js app, tokens, fonts, layout, content files, home text column, subpages with
   placeholder content, Docker image, deploy to the home server (staging).
2. **The room:** port the prototype to React Three Fiber; the new objects (gaming desk, bike and map,
   shoes); panels; hotspots; `?focus=`; reduced motion and no-WebGL fallback.
3. **Live room:** time-of-day lighting; terminal.
4. **Live data:** GitHub commit; Strava (SQLite cache and token, privacy trimming); music (curated, then optional
   ListenBrainz).
5. **Polish and launch:** real content, phone test, Lighthouse, OG image, production deploy on the
   Oracle VM, domain.
6. **Home, rides and the room in Signal** (added after the owner's review): home as the about page,
   rides on Moves, the full-screen light room with a motorcycle, the terminal as a small shell.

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
