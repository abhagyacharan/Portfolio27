# Where the site's words and pictures live

Everything the site says is in `content/`, and its pictures are in `public/`. You never need to
touch code to change them. Every file is checked when the site builds: if a field is missing or
wrong, `pnpm build` (and `pnpm test`) stops and names the file and the field.

After editing, restart `pnpm dev` (or rebuild) and look at the page.

| What | File | Pictures |
|---|---|---|
| Name, role, location, links, tech stack, work, education (the Path) | `content/site.json` | – |
| About text (the terminal's `about` file; not shown on home) | `content/about.mdx` | – |
| Projects | `content/projects/<slug>.mdx`, one file per project | `public/projects/<slug>/` |
| Trips and rides (Life) | `content/rides/<slug>.mdx`, one file per entry | `public/rides/<slug>/` |
| Albums (Life, Music) | `content/music.json` | `public/music/` |
| Now | `content/now.mdx` | – |
| Every label, heading and button text | `content/pages.json` | – |
| Resume | `public/resume.pdf` (the link shows once the file exists) | – |

## Projects

One file per project in `content/projects/`. The file name is the address: `mockr.mdx` is
`/projects/mockr`.

```mdx
---
title: 'Mockr'
oneLiner: 'AI mock-interview platform that generates personalised questions.'
year: 2025
stack: [React, FastAPI, PostgreSQL, LangChain]   # the first three show on home
links:
  github: 'https://github.com/you/mockr'          # leave out a link you don't have
  live: 'https://mockr.example.com'
featured: true      # true: shown under Selected projects on home
order: 1            # sort order, 1 first
cover: '/projects/mockr/cover.jpg'   # follows the cursor over the project list
screenshots:                          # optional: a row on the project's page that scrolls sideways
  - src: '/projects/mockr/shot-1.jpg'
    alt: 'The Mockr dashboard with a finished session'
  - src: '/projects/mockr/shot-2.jpg'
    alt: 'Feedback on one answer'
---

## The problem
...the write-up, in Markdown: headings, lists, links, `code`...
```

- Put the cover in `public/projects/mockr/` (PNG, JPG, WebP or SVG, 16:10, about 960×600). It is
  the picture that follows the cursor over the projects list, cropped to 16:10.
- `screenshots` show in one row at the same height, in this order; wide desktop shots and tall
  phone shots can mix. Keep each under about 2000 px on its long side. Without any, the slot says
  "coming soon".
- To add a screenshot inside the write-up: put it in the same folder and write
  `![What it shows](/projects/mockr/screen-1.png)`.
- Remove `placeholder: true` (the "Your newest project" card has it) once a project is real.
- A link of `'#'` is treated as missing and not shown.

## Trips and rides (Life)

One file per entry in `content/rides/`: a motorcycle ride, a trip, or any other outing (a game of
badminton, a gig). The file name is the address: `chikmagalur.mdx` is `/life/chikmagalur`. The
first line of the front matter, `kind`, says which: `ride` (the default when it is missing),
`trip` or `outing`.

A trip or outing has a place and dates instead of ride numbers. Every kind of page looks the
same: the write-up and the places sit in the blue block, the photos under it.

```mdx
---
kind: trip                # or outing
title: 'A weekend in Chikmagalur'
date: 2026-08-14          # the first day
endDate: 2026-08-16       # optional: the last day (the list then shows "3 days")
where: 'Chikmagalur, Karnataka'
places: [Mullayanagiri, Baba Budangiri, Hebbe Falls]   # optional
cover:
  src: /rides/chikmagalur/cover.jpg
  alt: 'Mist over the hills at Mullayanagiri'
photos:                   # as many as you like; clicking one opens the photo viewer
  - src: /rides/chikmagalur/photo-1.jpg
    alt: 'The road up to the peak'
---

The story, in Markdown.
```

A ride has the route and its numbers:

```mdx
---
title: 'Hyderabad to Srisailam'
date: 2026-10-04
from: Hyderabad
to: Srisailam
places: [Achampet, Mannanur, Srisailam]
distanceKm: 232
duration: 330            # riding time in minutes; average speed is worked out from it
bike: Triumph Speed 400
cover:
  src: /rides/srisailam/cover.jpg
  alt: 'The ghat road down to the Krishna at sunrise'
photos:
  - src: /rides/srisailam/photo-1.jpg
    alt: 'Tea stop at Mannanur'
  - src: /rides/srisailam/photo-2.jpg
    alt: 'The bike at the viewpoint'
---

The story of the ride, in Markdown.
```

- The page shows up to six photos on desktop (four on phones); with more, the last one is blurred
  under "+N more" and opens the viewer, which has all of them.
- Photos go in `public/rides/<slug>/`. Every photo needs `alt`: one line saying what is in it
  (screen readers read it out).
- Make photos about 2000 px wide; the site resizes them for each screen.
- Check photos for location data you don't want public: the site does not strip EXIF from files in
  `public/`. Exporting from your phone's "share" or "save for web" usually drops it.
- Remove `placeholder: true` from the two samples (a ride and the Chikmagalur trip) once they are
  real, or delete them.
- Rides synced from Strava (once Strava is set up) appear on Moves by themselves; these files are
  the ones you write up by hand with photos.

## Albums (Music)

`content/music.json` holds the albums you keep coming back to: the fallback for the albums on
`/life`, in the room's record player panel, and on Life while nothing is playing.

```json
{
  "onRepeat": [
    {
      "title": "Currents",
      "artist": "Tame Impala",
      "kind": "album",
      "cover": "/music/currents.jpg",
      "link": "https://music.youtube.com/playlist?list=..."
    }
  ]
}
```

- `kind` is `album`, `playlist` or `track`. `cover` and `link` are optional.
- Covers go in `public/music/` (square, about 600×600). Paths start with `/music/`.
- **Filled in automatically:** once ListenBrainz has at least three of your albums with covers,
  the site shows your most played albums instead (with covers, ADR 0020). This list is the
  fallback: shown until then, and whenever ListenBrainz is unreachable. See
  `docs/music-setup.md`, "Album covers".

## Now

`content/now.mdx` (shown on the corkboard in the room and in the terminal; there is no Now page):

```mdx
---
updated: 2026-12-09
status: 'Building the room for my portfolio'
---

- **Building:** ...
- **Learning:** ...
- **Reading:** ...
- **Looking for:** ...
```

- Change `updated` each time you edit; the page shows it.
- The list is Markdown: add, remove or rename lines freely.

## Work page (`/`)

| On the page | File | Field |
|---|---|---|
| Your name | `content/site.json` | `name` (`accent` is the light first word, `rest` the others) |
| The line under the name | `content/site.json` | `role` |
| The intro paragraphs | `content/site.json` | `about` (a blank line, `

`, starts a new paragraph) |
| Email, GitHub, LinkedIn, X addresses | `content/site.json` | `links` |
| "Email me", "Resume" link words | `content/pages.json` | `ui.links.contact`, `ui.links.resume` |
| Things I've built (heading) | `content/pages.json` | `work.sections.projects` (`before` + light `accent` word) |
| Each project's title, line, year, stack | `content/projects/<slug>.mdx` | front matter (`title`, `oneLiner`, `year`, `stack`) |
| Path (heading) | `content/pages.json` | `work.sections.path` |
| Path steps and job descriptions | `content/site.json` | `work` (`role`, `org`, `start`, `end`, `summary`) and `education` |
| "What's next?" and "now" on the timeline | `content/pages.json` | `home.timeline.next`, `home.timeline.present` |
| Tools I build with (heading) | `content/pages.json` | `work.sections.stack` |
| The tools | `content/site.json` | `stack` (groups of items; an empty list hides the section) |
| What I believe (heading) | `content/pages.json` | `work.sections.belief` |
| The belief paragraph | `content/pages.json` | `work.belief` |
| Currently (heading, rows, Now link) | `content/pages.json` | `work.sections.currently`, `work.currently`, `work.nowLink` |

Dates on the Path are `YYYY-MM`; leave `end` out for the current job.

## Life page (`/life`)

| On the page | File | Field |
|---|---|---|
| The big title | `content/pages.json` | `life.title` (`before`, light `accent` word, `after`) |
| The tab name and the search description | `content/pages.json` | `life.name`, `life.intro` |
| Rides and trips, Music, Off the clock (headings) | `content/pages.json` | `life.sections.rides`, `.music`, `.clock` |
| The line under Rides and trips / Music | `content/pages.json` | `life.ridesLead`, `life.musicLead` |
| Each ride or trip | `content/rides/<slug>.mdx` | see "Trips and rides" above |
| Off the clock rows | `content/pages.json` | `life.hobbies` (`name` and `line` for each) |
| "Albums I keep coming back to" | `content/pages.json` | `music.gridHeading` |

## Everywhere

| On the page | File | Field |
|---|---|---|
| Nav tab names (Work, Life) | `content/pages.json` | `work.name`, `life.name` |
| "Step into my room" | `content/pages.json` | `home.roomLink` |
| Footer words and page links | `content/pages.json` | `ui.footer` |
| Room object labels and panels | `content/pages.json` | `roomUi.objects` |

To find any line quickly, search the `content/` folder for a few of its words (in VS Code:
Ctrl+Shift+F, "files to include": `content`).
