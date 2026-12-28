# Portfolio27: product requirements (PRD)

Status: built (phase 9, ADR 0024)
Owner: Aela Bhagya Charan
Last updated: 2026-12-27
Related: [../DESIGN.md](../DESIGN.md) (how it looks and moves) · [architecture.md](architecture.md) (how it's
built) · [adr/](adr/) (decisions) · [ideas.md](ideas.md) (parked)

This describes the site as it is now. The versions before it (a live 3D room with a terminal, phases 2 to 8)
are told in the [build log](build-log.md) and the [phase specs](specs/); this file's git history has the old
requirements.

---

## 1. What we are building

A personal portfolio for a full-stack developer, in two tabs:

- **Work**: who I am, the things I've built, the tools behind them, my path, what I believe and what I'm on now.
- **Life**: rides and trips, the music I'm playing, and what I do off the clock.

What people remember it by is **loose parts**: one detail from each app hangs around the name, goes into the app
it came from as the page scrolls, and works once it lands. Life does the same with a photograph from each trip.

The text is always enough on its own. Nothing is reachable only through an animation or a demo.

### Goals

1. A recruiter gets name, role, what I'm looking for and a way to reach me on the first screen, with no
   interaction.
2. A visitor can try the work, not only read about it.
3. A curious visitor remembers it: "the one where the pieces fly into the apps".
4. Updating content is editing one file and pushing. No CMS, no database for content.

### Non-goals

- 3D (built twice, dropped by the owner), a game, or a tour.
- A blog, speaking or community sections, until there is something to put in them.
- A CMS, comments, analytics, a contact form.
- Copying another portfolio's layout, palette or wording.

---

## 2. Stack (summary)

One Next.js app (TypeScript, Tailwind) in a Docker container on an Oracle Cloud ARM VM, served through a
Cloudflare Tunnel. Content lives in MDX and JSON files. One SQLite file caches live data and keeps the Strava
token. No Postgres, no Redis, no CMS, no cron, no 3D and no animation library.

The full table and the reasons are in [architecture.md](architecture.md).

---

## 3. Site map

| Route | What it is |
|---|---|
| `/` | **Work** (§4) |
| `/projects/[slug]` | One project: one line, year, stack, links, screenshots, the write-up, the next project |
| `/life` | **Life** (§5) |
| `/life/[slug]` | One ride or trip: when, where, the numbers, the cover, the story, places, every photo (they open in a viewer) |
| anything else | The 404: a door that does not open, and the way back |

Old addresses keep working: `/projects` → `/#projects`, `/moves` and `/moves/[slug]` → `/life`, `/music` →
`/life#music`, `/about` → `/`, `/now` → `/#work-currently`, `/room` → `/` (a temporary redirect, so the room could
come back).

---

## 4. Work

In this order:

1. **Intro.** Name, role, Email me, Resume, GitHub, LinkedIn, X, and one text that goes from what I did, to
   what I do, to what I want next. All of it stands in the middle, and the loose parts hang on both sides.
2. **Things I've built.** Each project has its name, year and stack, one line, a way to it (the live site, or its
   code) and a demo that works:
   - **Ledge**: add an expense or a task by typing or by holding the button; tick tasks off; see what is safe to spend.
   - **Trackr**: open an exercise, set weight and reps, log the set; the chart and the record follow.
   - **This portfolio**: drag between light and dark.
   - **Mockr**: answer three interview questions from a resume; get them graded and scored.
   - **CalorEase**: pick a dish; it names it and says what it takes to burn it.
   - A project with nothing to show yet stands as "coming soon", without a demo.
3. **Tools I build with.** Choose a project to see what it is made of.
4. **Path.** School, internship, job, and "What's next?", with the job descriptions.
5. **What I believe.** One paragraph whose words get put right as you read, and a button to fix.
6. **Commit history.** The last year on GitHub, a square for each day, and my three latest public commits.
7. **Currently.** What I'm building, learning and looking for.

The demos call nothing and save nothing. Their numbers are made up for the demo or come from the apps' own demo
accounts.

## 5. Life

1. **Title**, with a photo from each trip that sinks into its trip as the page scrolls.
2. **Rides and trips.** Written up by hand, with real photos.
3. **Music**: a turntable with what is playing now or was played last, and a crate of albums to put on it. The
   record turns; it does not play sound (see [ideas.md](ideas.md)).
4. **Strava**: totals and the latest activities. Off for now (`life.showStrava` in `content/pages.json`).
5. **Off the clock**: hobbies, one line each.

---

## 6. Live data

Everything is fetched on the server, cached, and has a fallback. If a source is down or not set up, the page
shows the last good value or leaves that part out. It never shows an error.

| Source | Shows | Refreshed | Without it |
|---|---|---|---|
| **GitHub** (public events) | the latest public commits: repo, message, how long ago | every 10 minutes | the list is left out |
| **GitHub** (public profile, ADR 0025) | contributions per day for a year | hourly | the calendar is left out |
| **ListenBrainz** (ADR 0019, 0020) | now playing or last played, the most played albums with covers | the song: up to every 10 seconds while a page is open | the albums in `content/music.json` |
| **Strava** | totals by type, latest activities, route lines | hourly | the section is off |

YouTube Music has no way to ask what is playing, so a scrobbler sends each song to ListenBrainz
([music-setup.md](music-setup.md)).

Privacy:

- GitHub: public activity in public repos only.
- Strava: only activities visible to Everyone. Route lines lose about 500 m at both ends, and reach the browser
  as a drawing without coordinates (ADR 0013). No live location. "Powered by Strava" stands where the data does.
- No tracking scripts and no third-party cookies. Album covers are served by the site itself, so a visitor's
  browser talks to no one else.

---

## 7. Look and feel

[DESIGN.md](../DESIGN.md) is the design system. In short: paper and ink with a little blue and orange, one
typeface, every other colour from the work; dark until someone picks light; each section fits one laptop screen.

---

## 8. Quality bar

- **Hosting:** runs from one `docker compose up -d` and survives a restart with no manual steps.
- **Speed:** every page is HTML from the server. No layout shift. Scrolling stays at 60 frames a second on a
  mid-range laptop.
- **Screens:** works from 375 px wide. On a laptop, every section, project and trip fits the screen.
- **Accessibility:** WCAG AA contrast, everything by keyboard, 44 px targets, reduced motion respected.
- **Without JavaScript**, or in a browser without scroll-driven animation, the pages are complete.
- **Sharing:** titles, descriptions, a share image for the site and for each project, a sitemap.

---

## 9. Content

Where each word and picture lives: [content-guide.md](content-guide.md).

| Content | File |
|---|---|
| Name, role, intro, links, path, tools | `content/site.json` |
| Projects | `content/projects/*.mdx`, `public/projects/<slug>/` |
| Rides and trips | `content/rides/*.mdx`, `public/rides/<slug>/` |
| Albums behind the live list | `content/music.json` |
| Headings, labels, what I believe, currently, hobbies | `content/pages.json` |
| Words and numbers in the demos | `content/demos.json` |
| Resume | `public/resume.pdf` |

---

## 10. Open questions

- **Strava:** switch the section on? It needs the owner's API app and token
  ([launch-checklist.md](launch-checklist.md)).
- **Sound:** should a picked record play a preview? It would add an outside service, so it waits for the owner.

Later ideas are in [ideas.md](ideas.md).
