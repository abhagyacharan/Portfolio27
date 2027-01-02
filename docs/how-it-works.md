# How the site works

A guided tour of abhagyacharan.xyz: what you see, how each piece works, and where its code is. It is written so
you can read it from top to bottom, or use it to explain the site to someone. No part assumes you know the code.

Other documents go deeper on one thing each: [DESIGN.md](../DESIGN.md) (the rules of the look),
[architecture.md](architecture.md) (why the repo is laid out like this), [content-guide.md](content-guide.md)
(changing words and photos) and [adr/](adr/) (why each big decision was made).

**Contents**

1. [The short version](#1-the-short-version)
2. [A walk through the site](#2-a-walk-through-the-site)
3. [How a page reaches you](#3-how-a-page-reaches-you)
4. [How the code is organised](#4-how-the-code-is-organised)
5. [The loose parts](#5-the-loose-parts)
6. [Animation tied to scrolling](#6-animation-tied-to-scrolling)
7. [The smaller animations](#7-the-smaller-animations)
8. [How everything fits one screen](#8-how-everything-fits-one-screen)
9. [The header and footer](#9-the-header-and-footer)
10. [Work, section by section](#10-work-section-by-section)
11. [The five demos](#11-the-five-demos)
12. [Life, section by section](#12-life-section-by-section)
13. [Project pages, trip pages and the 404](#13-project-pages-trip-pages-and-the-404)
14. [Live data](#14-live-data)
15. [Colour, light and dark, type](#15-colour-light-and-dark-type)
16. [When something is missing](#16-when-something-is-missing)
17. [Privacy and security](#17-privacy-and-security)
18. [Tests](#18-tests)
19. [How it runs and gets deployed](#19-how-it-runs-and-gets-deployed)
20. [Where to change what](#20-where-to-change-what)
21. [Questions people ask](#21-questions-people-ask)
22. [Words used here](#22-words-used-here)

---

## 1. The short version

The site has two pages, **Work** and **Life**.

Its idea is called **loose parts**. Every app I built has one small detail you would recognise it by: the orange
button in Ledge, the gym plates in Trackr, a graded answer in Mockr, a dish in CalorEase. Those details float
around my name at the top. As you scroll, each one travels down the page and locks into the app it came from.
Once it lands, it is no longer decoration: it is the real button or card, and it works.

Life does the same with photographs: one from each trip hangs around the title and sinks into its trip.

Three facts explain most of how it is built:

- **The page is complete before any animation runs.** The server sends finished HTML with every part already in
  its right place. The animation only takes things away for a moment and brings them back.
- **There is no 3D and no animation library.** The motion is CSS plus one small script of about 330 lines.
- **What looks live is live.** The commit calendar and the song on the turntable come from GitHub and ListenBrainz.
  If one of them is down, the page shows something sensible instead of an error.

It is built with Next.js, React, TypeScript and Tailwind, and runs in one Docker container on my own server.

---

## 2. A walk through the site

### Work (`/`)

1. **The name**, in the middle of the screen with my role, a short text about me and how to reach me under it, and
   nine loose parts around it.
2. **Things I've built.** Ledge, Trackr, this portfolio, Mockr and CalorEase, each with a demo you can use, and
   one project marked as coming soon.
3. **Tools I build with.** Point at a project and only the tools it uses stay lit.
4. **Path.** A line that draws itself from college to now, and on to "What's next?".
5. **What I believe.** A paragraph with crooked words that straighten as you scroll.
6. **Currently.** What I'm building and looking for.

### Life (`/life`)

1. **The title**, with a photo from each trip around it.
2. **Rides and trips.** Goa, Chikmagalur, Ananthagiri Hills and Medak Church.
3. **Music.** A turntable with what I'm playing now, and a crate of albums you can put on it.
4. **Off the clock.** Hobbies, one line each.

### Behind those

Each project has a page (`/projects/ledge`) and so does each trip (`/life/goa`). Anything else is a 404: a door
that doesn't open. The header and footer are the same everywhere.

---

## 3. How a page reaches you

```
 you ──> Cloudflare ──> tunnel ──> Next.js container on the VM
                                     │
                                     ├─ content/   words, projects, trips (files)
                                     ├─ public/    photos, resume
                                     └─ SQLite     last known calendar, song, albums
                                           ▲
                                           │ refreshed now and then, on the server
                                     GitHub · ListenBrainz
```

1. **You open a page.** The request goes through Cloudflare, which handles HTTPS, and down a tunnel to the server.
2. **The server already has the page.** Pages are made ahead of time as plain HTML. Work and Life are made again at
   most once a minute, so live details stay fresh without doing the work for every visitor (`revalidate = 60`).
3. **Your browser shows it at once.** Text, layout, links and every demo are in that first HTML.
4. **Then the script wakes up.** React makes the interactive pieces respond. About 1.7 seconds in, or as soon as you
   scroll, the loose parts take off.

Most of the site never becomes JavaScript in your browser. React has two kinds of component: **server components**,
which only produce HTML, and **client components**, which also run in the browser. Files that start with
`'use client'` are the second kind. Only things that react to you are client components: the demos, Tools, the
turntable, the photo viewer, the row of screenshots, the header with its theme switch, and small things like the
footer's greeting and the 404 door.

---

## 4. How the code is organised

| Folder | What is in it |
|---|---|
| `content/` | Everything the site says, as JSON and MDX files |
| `public/` | Photos, screenshots, the resume |
| `src/app/` | The routes. Each file is one address and does almost nothing itself |
| `src/components/` | What you see, by area: `shell`, `work`, `parts`, `life`, `project`, `live` |
| `src/content/` | Reads `content/` and checks it |
| `src/server/` | Anything with a secret or an outside call |
| `src/lib/` | Pure calculations, each with tests beside it |
| `src/styles/tokens.css` | Every colour and size with a name |
| `src/app/globals.css` | Type styles, layout helpers and all the CSS animation |

**Following one page through the code.** `src/app/(site)/page.tsx` asks `liveData()` for the calendar and
returns `WorkPage`. `WorkPage` loads the words and projects, then lists the sections in order: `Hero`, `Projects`,
`Tools`, `Path`, `Belief`, `Commits`, `Currently`, and last `LooseParts`, which draws nothing and only moves things. The header
and footer come from the layout around it, `SiteShell`.

**Content is checked.** No component has its own text. Each file in `content/` is read by a loader and compared with
a schema written in Zod (`src/content/schemas.ts`). If a project has no title, or a date is written wrong, the build
stops and names the file and the field. A mistake can't reach the live site as a broken page.

---

## 5. The loose parts

This is the heart of the site. The code is in `src/components/parts/LooseParts.tsx` (moving things) and
`src/lib/loose.ts` (deciding where they should be).

### Every part exists twice

| | What it is | Where |
|---|---|---|
| **The slot** (`Loose`) | the real, working part | inside its app |
| **The anchor** (`Anchor`) | a picture of the part, which can't be clicked or focused | around the name |

They share an id, such as `ledge-plus`. The server sends both in place: pictures at the top, real parts in their apps.
If nothing else happened, the page would already be right.

### The switch you don't notice

1. The pictures pop in one after another with a small bounce (CSS).
2. The script waits 1.7 seconds, or until you scroll.
3. It measures where every picture and every slot is on the page.
4. It moves the *real* parts from their apps up to exactly where their pictures are, with the same tilt and size.
5. In the same moment it hides the pictures.

From then on, what you see floating is the real part. That is why it can arrive and simply work: nothing is swapped at
the end.

A part can look different while loose. Mockr's answer shows its green "correct" look in the air, but arrives as an
unanswered option. A CSS rule named `loose:` applies only while a part is away from home.

### Where a part should be: one function of the scroll

For every scroll position there is one right answer to "where is this part?". The answer has four numbers: how far
from its slot sideways and down, how much it is turned, and its size. All zero, at size 1, means home.

Nothing is played like a video. If you scroll back up, the parts go back the way they came. Stop halfway and they
stop halfway.

Each part has its own route, called a `Trail`:

| Order | Part | Leaves after this much of a screen | How it goes |
|---|---|---|---|
| 1 | CalorEase's dish | 2% | out by the left |
| 2 | Ledge's "safe to spend" card | 5% | out by the left |
| 3 | Trackr's plate streak | 9% | falls |
| 4 | Mockr's answer | 12% | out by the left |
| 5 | Trackr's record | 17% | falls |
| 6 | Ledge's task box | 22% | out by the left |
| 7 | Trackr's weight dial | 27% | out by the right |
| 8 | Ledge's mood picker | 32% | out by the right |
| 9 | Ledge's orange button | 40% | stays in sight |

- **Those that fall** drop out of the screen, faster and faster like something falling. They come back up from under
  the screen.
- **Those that leave by a side** slide back in from the same side, level with their place. The dish is the exception:
  it leaves by the left and comes back from below.
- **Nothing shows up early.** While you look at Ledge, nothing of Trackr is on screen. Its parts start to move once
  Ledge is more than half gone, and go straight home as you scroll.
- **The orange button** never leaves the screen, because Ledge is the next thing on the page. It rides down in the
  empty strip beside the "Things I've built" heading and shows the way.

Everything on the left leaves by the side for a reason: the first heading comes up right under it, and a falling
part would cross the words. They go one after the other, because all at once looked like noise.

Three parts, the task box, the weight dial and the answer, are as wide as their app lets them be. They are narrower while they
float, and open out to their full width as they land.

**They are always home in time.** `landAt` works out the moment the whole app will be on screen, and each part has to
be in its slot just before that. You never see an app with a hole in it.

### Making it feel physical: the spring

The function above gives a *target*. The part doesn't jump to it; it is pulled there by a spring, 60 times a second:

```
speed  += (190 × distance to target − 21 × speed) × time
position += speed × time
```

The first number is how strongly it pulls (stiffness) and the second how much it resists (damping). With these two it
arrives quickly and goes a touch too far before it settles, which is what makes it feel like an object. Position,
turn and size each have their own spring.

Two small things are added on top:

- **It drifts.** A slow wave of up to 5 pixels, different for each part, so they never look frozen. It fades as a part
  gets close to home.
- **It avoids your cursor.** Within 210 pixels of the mouse a part is pushed away, up to 54 pixels when you are right
  on it. There is no such thing on touch screens.

Clicking a part in the air scrolls you to its app.

### Life sinks instead

On Life the photos use a gentler route (`poseAt`). They all start with the first scroll and sink slowly down the
screen, over about one screen of scrolling. The first one can be followed all the way into Goa. The others wait
underneath their own trip and rise into it. The first one also
grows on its way: it fills the room between the title and Rides and trips, then becomes small again and goes home. It is
one curve from start to end, so it never stops on the way. All of them pass over the words.

These photos don't use the spring for their path. The script works out the whole path once, as a list of positions, and hands it to the
browser as one animation that runs on the scroll (a `ScrollTimeline`). The part of the browser that scrolls the page
then moves the photos too, in the same step. A script that chases the scroll is always a frame behind, and on a phone
you can see that. An older browser that can't do this gets the spring.

While they hang there, they back away from the cursor as the parts on Work do. That is a second, small movement on top of the
path, and that one is the spring. A large photo is pushed hardest near its edges.

### On a phone

There is no empty space beside the words on a phone, so a falling part would cross them. There, each part leaves by
the nearest side of the screen and comes back in from that side, level with its slot. All nine
hang in the hero on a phone too, four around the name and five under the words, and some run off the side of the screen.
Here too the browser moves them, not the spring.

### Why they look the same before and after

For the first two seconds the hero shows pictures of the parts; then the real ones from the demos take over and can move.
You should not see that happen. Two things gave it away at first. A part that fills its place in the demo has other
proportions there, so it changed shape. And a moving part is drawn once by the browser and then stretched and tilted by
the graphics card, which made it soft. Now each part takes the proportions of its picture while it is away, and is drawn
as large as it is in the hero and a little finer than the screen. Its place in the demo keeps its size in the meantime.

### Why it stays smooth

- It only changes `transform`, which the browser can do without laying out the page again.
- It writes to the element directly. React does not re-render while you scroll.
- Positions are measured once, and again only if the page changes size, not on every scroll.
- A part that is off screen skips the spring and goes straight to its target.
- When nothing moves, the loop stops completely.

### The initials

The A, B and C in the header are the same idea. On Work they are not in the header at first. When you scroll, each
line of my name nears the top, and its first letter shrinks into the header, where the small letter takes over. On
every other page they are simply there. The same script does this.

---

## 6. Animation tied to scrolling

Everything here is plain CSS, using a newer browser feature called **scroll-driven animation**. A normal CSS animation
runs on time. These run on scroll position: halfway through the scroll is halfway through the animation. The
browser does it all itself, with no script.

### Sections that hold still

Path and What I believe stop in the middle of the screen while something happens in them. This is how:

```
 ┌───────────────────────────┐  .hold        the section is 180% of the screen tall
 │ ┌───────────────────────┐ │
 │ │  .hold-still          │ │  what you see is one screen tall and `sticky`,
 │ │  Path, or the block   │ │  so it stays put while the extra 80% scrolls by
 │ └───────────────────────┘ │
 │         (80% extra)       │
 └───────────────────────────┘
```

The page hasn't stopped scrolling. You are using up the extra height, and that is the timeline of the animation. It
only happens on wide windows that are tall enough, because on a phone the section wouldn't fit one screen.

### Path

While the page holds, a solid line grows from left to right with an orange dot at its end. Each stop pops as the dot
reaches it, and its text goes from slightly faded to full. Then the dashed part, to "What's next?", is uncovered. All
the text can be read before the line gets there. On a phone the line runs down instead.

### What I believe

Four marked bits of the paragraph start wrong: tilted, too high and too small, dropped, or upside down. While the page holds, each is put
right in turn and gets an underline, about one turn of the mouse wheel for each. The words are normal text in
`content/pages.json`, marked with `*stars*` or `_underscores_`.

### Things that settle as they arrive

- **`rise`:** headings, names, lines and rows come up and appear as they enter the screen, one after the other because
  they enter one after the other. It follows your scrolling, not a clock.
- **The commit calendar** fills in from the left, one week after the other.
- **`assemble`:** some pieces of the demos, and the other photos of a trip, start a little off and slide into place as
  they enter the screen.
- **`cover-drift`:** the large photo at the top of a trip page grows slightly as you scroll past it.

Browsers without this feature show all of these finished and still.

---

## 7. The smaller animations

| What you see | How it works |
|---|---|
| The name rises in, line by line | CSS on load, 70 ms between lines |
| Light and dark fade into each other | The browser's View Transitions: it takes a picture of the old page and fades it into the new one. Only opacity changes, so the graphics card does it alone. (It was a growing circle before, which had to be drawn again on every frame) |
| A link's underline comes in from the left and leaves by the right | A 2-pixel background line that changes width and side |
| The arrow on "Live site" flies away and returns | Two arrows in a box one arrow big: one leaves as the other enters |
| Buttons shrink a little when pressed | `scale: 0.96` with a spring |
| "hello" in ten languages at the end | One greeting every 340 ms, the first time the footer comes into view |
| Money in Ledge counts to its new value | A 0.7 second count that slows down at the end |
| A record is stamped, a new value drops in | Small CSS animations named `stamp`, `tick` and `turn` |
| The 404 door rattles | Each press plays it again |

There are only two easing curves in the whole site. `--ease` is for things that change or arrive. `--spring` goes a
little too far and comes back, for things that land or are pressed. Using the same two everywhere is a large part of
why it feels like one thing.

---

## 8. How everything fits one screen

On a laptop, each section, project and trip fits on one screen under the header. The usual laptop shows only about 730
pixels of page, so this takes work.

- **Large text looks at both width and height.** A heading's size is written like `min(10vw, 18svh)`: 10% of the
  width or 18% of the height, whichever is smaller. Each has a limit in pixels too, so it doesn't grow forever on a
  big monitor.
- **Demos are drawn once, then fitted.** Each demo is drawn at a fixed height, for example 610 pixels for Trackr. CSS
  divides the free space by that height and zooms the demo by the result, between 0.76 and 1.15 times (at least 0.85 on a phone or foldable held sideways). This is
  the `.fit` class.
- **Words come before fitting.** Shrinking has a cost: at one point some words were 9 pixels. The demos were redrawn
  shorter, and a test now measures the real size of the smallest words.
- **The turntable** takes whatever height is left after the header and its heading.

Everything also shares one width. The class `wrap` gives the same left and right edge to the header, headings, demos,
the blue block, the turntable and the footer. It is at most 1400 pixels wide, centred.

There is one main breakpoint, at 900 pixels: one column below it, the wide layout from there. From 1200 pixels Trackr
and this portfolio stand beside their words, and Mockr and CalorEase share a row.

---

## 9. The header and footer

Code: `src/components/shell/`.

**Header** (`SiteHeader`). It stays at the top and has three things: the initials, Work and Life, and the theme switch.
The page you are on is in its own colour, blue for Work and orange for Life. The other is grey until you point
at it. A project page counts as Work and a trip page as Life.

**Theme switch** (`ThemeToggle`). See [section 15](#15-colour-light-and-dark-type).

**Footer** (`SiteFooter`). "Say hello." is as large as it can be, and the whole line is a link that opens an email to
me. On a phone the two words are on two lines, so
they can be twice as large. Under it are the other ways to reach me, who made the site, and a button back to the top. The background is a gradient made in CSS:
near-black, blue from the lower left, orange from the lower right, and a faint grain over it. The grain hides the
stripes you often see in large dark gradients.

---

## 10. Work, section by section

Code: `src/components/work/`.

### The name (`Hero`)

On a wide screen this section is exactly one screen. The name in three rows, my role, the text and the links stand in
the middle. The text is one weight and one colour, so it reads as one voice. The links are grey and turn white when you
point at them; a line draws in under the two that are words.

What is left on each side belongs to the parts: four on the left, five smaller ones on the right, so that both sides
weigh the same. Each is placed by its centre in percent of its side, and they grow and shrink with that space. A test
checks that none touches a word or is cut off by the screen.

On a phone the words come first, so that who I am, what I want and how to reach me are on the first screen. Four parts
hang around the name and may cover a corner of it; five hang under the links. None covers the text or a link.

### Things I've built (`Projects`)

Each project has a name, year and stack, one line about it, one button and one demo. The button is orange and says
"Live site" if the project is running somewhere. Otherwise it is a quiet one that leads to the code.

In the margin of each demo is a clue: a short note such as "Answer a question", a little askew, with an arrow that draws
itself to the demo (`Clue`). It reaches past the edge of the page's column on purpose, because without it people don't
notice that the demos work. The one for this portfolio hangs under the line you can drag and goes away once you have. On
a phone the words stand beside the button instead. They are the `clue` of each app in `content/demos.json`.

There are three layouts. Ledge is wide, with its words above. Trackr and this portfolio stand beside their words. Mockr
and CalorEase are half a row each. The order comes from the `order` field in each project's file.

### Tools I build with (`Tools`)

Each tool has a small dot for every project that uses it. The dots are worked out, not written by hand: the site
compares my list of tools with the `stack` of each project (`src/lib/tools.ts`). Point at a project to light up its
tools for a moment, or press it to keep them lit. A clue says so: "Hover over a project" with a mouse, "Tap a project" on
a touch screen. On a phone the six groups are lists, two to a row.

### Path (`Path`)

The stops come from `education` and `work` in `content/site.json`. They are spread evenly over the first 80% of the
line, and the last 20% is the dashed part. A new job in the file places itself.

### What I believe (`Belief` and `Details`)

The blue block. Under the heading are three small details to try. They share one place, and the three names above it
switch between them. A phone shows only the words.

- **Four passes** (`Passes`). The same small thing, deleting a task, four times better. In 1 it is just gone. In 2 the
  others close the gap. In 3 it leaves to the side. In 4 a small bar pops up with Undo, which brings the task back to
  where it was. The bar goes away after five seconds, but not while you are pointing at it.
- **Menu path** (`MenuPath`). Going straight from "Move to" to "Archive" crosses other items, and most menus then
  switch to those. The careful one draws a triangle from where you left the item to the two near corners of the second
  menu. As long as you are inside it, you are on your way there. On a touch screen a pointer shows it by itself.
- **Trust your eye** (`YourEye`). You drag a triangle to the middle of a circle. A triangle is heavier on its flat side,
  so it looks centred a little to the right of where a ruler would put it, where its three corners are equally far from
  the edge. That place is `LOOKS_RIGHT` in `src/lib/details.ts`.

### Commit history (`Commits` and `Calendar`)

A square for each day of the last year, bluer the more I did, as on my GitHub profile. The server reads it from that
public profile, so it can't show anything a visitor couldn't see there. The line under it names my busiest day, or the
day you point at. There is no list of my latest commits:
GitHub's public feed sometimes misses pushes for days, so it would show old ones as the latest. On a phone
there is room for the last 22 weeks. If GitHub gives nothing, the section isn't there.

### Currently (`Currently`)

Labels on the left, sentences on the right.

---

## 11. The five demos

Code: `src/components/parts/`, one file per app. They are small versions of the real apps in the apps' own colours.
On a phone each shows less, so that it fits one screen: Ledge has three tasks and no journal text, Trackr one exercise,
Mockr no resume, and CalorEase has the answer beside the photo without the list of dishes.

Pressing a button again and again leads nowhere: the task list has room for ten and never has the same one twice, an
exercise takes eight sets and then says "Enough for today", and money that is gone can't be spent.

**They call nothing and save nothing.** Everything they know is in `content/demos.json`, and reloading the page resets
them.

### Ledge

One day in a money, tasks and journal app.

- **The orange button** pretends to listen: a sentence appears word by word, such as "Paid two forty for lunch". Then
  it shows what it understood, ₹240 under Food & Groceries, and waits. Only if you press Save does the money go down
  and the category go up. It never uses your microphone. Pressing it again gives the next example, and one of them
  is a task.
- **Tasks** can be ticked off. You can also type one: `pay rent tomorrow 5pm #home` becomes "Pay rent", "Tomorrow,
  5:00 pm", in the list Home. A small function finds the day, the time and the `#list` and leaves the rest as the
  title (`readTask` in `src/lib/demos.ts`).
- **The mood picker** slides to what you choose.

### Trackr

A gym log. Choose an exercise, set the weight and reps with the plus and minus buttons, and log the set.

- **The chart** shows the best of each day. Days that set a record are red.
- **Records are really worked out.** Each set is turned into an estimated one-rep max with the Epley formula,
  weight × (1 + reps ÷ 30). A set is a record if that beats everything before it, or if it is the most weight at that
  number of reps. The newest record is red; the one it beat goes back to normal.
- **Well rested**, beside the day, is Trackr's Ready to train: last night against your usual. Here it is only a picture.
- **The streak** gains a day with your first set, and the plate for this week fills up.
- On phones that can, a record makes a short buzz.

### This portfolio

Two screenshots of this page lie on top of each other, one light and one dark. Dragging the divider changes how much
of the upper one is cut away. Underneath it is a normal range slider, so the arrow keys work too.

### Mockr

A mock interview with three questions. Each comes from a line of a resume, and that line is marked while its question
is open. Your answer is graded with a reason, and at the end you get a score and a comment that fits it.

### CalorEase

Pick a photo of a dish. A light scans it, and the twenty dishes the model knows are ruled out one by one until one is
left. Then you see its calories, what is in it, and how many minutes of each exercise would burn it. The scan takes
about a second. No model runs here: the result of each photo is written in `content/demos.json`, from the project's
own demo.

---

## 12. Life, section by section

Code: `src/components/life/`.

### The title (`LifePage`)

Four photos, one for each trip. The largest covers just the tip of the last letter of the title's longest line: its
place is worked out from the size of the title. The other three stand in a row under it, in the middle, overlapping a
little.

### Rides and trips (`Trips`)

Each has a name, its facts and a row of photos at one height. The site takes the cover, then the next photos until the
row is about 2.9 times as wide as it is tall. Each photo gets width in proportion to its shape, so they all end up
equally tall without being cropped. The whole entry is one link.

### Music (`Turntable`)

- The first record is what I'm playing now, or played last. It only spins by itself if I am really listening right now.
- Press the record to stop or start it. The arm moves with it.
- Pull another sleeve from the crate and it goes on: the arm lifts, the record lands, and it spins.
- It turns at 33⅓ a minute, as a real one does. The shine stays still while the record turns under it, as light would.
- Long song titles are never cut. They are set smaller, and what is in brackets at the end goes on its own line.
- It does not play sound. "Listen" opens the song on YouTube Music, or a search for it when only the site and not the
  song is known.

The page asks the server for the song every 15 seconds while its tab is open and visible, so a new song shows up
without reloading.

### Strava

There is a finished section for running and riding totals. It is off: `life.showStrava` in `content/pages.json`.

### Off the clock

A list of hobbies in my own words, in the same layout as Currently.

---

## 13. Project pages, trip pages and the 404

**A project page** has the name, one line, year, stack and links, then screenshots, then the write-up, then the next
project. The screenshots are in a row that scrolls sideways and stops at each one. Under it is a bar with a dot
for each and an arrow at both ends.

**A trip page** has the facts, a large cover, the story beside a list of places, and then every photo on a wall.

- **The wall** has two columns on a phone and three on a wide screen. Each photo goes into the shortest column so far.
  At the end each column is stretched or squeezed a little so that all of them finish on one line. The positions are
  worked out on the server, so nothing jumps while the photos load.
- **The viewer** opens when you press a photo. Swipe, use the arrow keys or the buttons, and press Escape to close it.
  You are then back on the photo you opened.

**The write-ups** are MDX files: Markdown that the site turns into its own headings, lists and links.

**The 404** says "This door doesn't open", with a door. Try the handle.

**Share images.** When a link to the site is pasted in a chat or a post, the preview picture is drawn by code from the
same name and parts (`src/components/og/`). Every project has its own; Life and the trips use the main one. The
picture's address starts with `SITE_URL`, or with `url` in `content/site.json` when that is not set.

---

## 14. Live data

Code: `src/server/`.

| Source | What it gives | Asked at most |
|---|---|---|
| GitHub | the calendar on my public profile | every hour |
| ListenBrainz | the song now or last | every 10 seconds, and only while someone is looking |
| ListenBrainz | my most played albums | every hour |
| Cover Art Archive | album covers | once per cover, then kept for 15 days |
| Strava (off) | totals and activities | every hour |

### Old answer first, new one in the background

Each answer is kept in a small SQLite file with the time it was fetched. When a page needs it:

```
 is there a saved answer?
   ├─ yes, and it is fresh ──> use it
   ├─ yes, but it is old ────> use it anyway, and fetch a new one in the background
   └─ no ────────────────────> wait up to 3 seconds, then use the fallback
```

This is called stale-while-revalidate. No visitor waits for GitHub, and the services are asked a few times an hour
instead of once per visitor. If a service fails, it is left alone for up to 5 minutes before the next try. There is no scheduled
job: if nobody visits, nothing runs.

### How my music gets here

YouTube Music has no way for a website to ask what I'm playing. A small tool on my devices, called a scrobbler, sends
each song to ListenBrainz, a free public service, and the site reads it from there
([music-setup.md](music-setup.md)).

If fewer than three of my most played albums have covers, or ListenBrainz isn't answering, the crate shows the list in
`content/music.json`. The covers are downloaded by the server and served from this site.

---

## 15. Colour, light and dark, type

**Colour.** The site itself has paper, ink, blue and orange. Every other colour belongs to an app or a photo. Each has a
name (a CSS variable, or "token") in `src/styles/tokens.css`. Components use names, never colour codes, so changing
one line there changes it everywhere.

**Light and dark.** The site is dark until you choose light, whatever your computer is set to. The `<html>` element has
the class `dark`, which gives the same token names other values. Your choice is kept in your browser. A tiny script at
the very top of the page reads it before anything is painted, so a light page never flashes dark first.

The apps keep their own colours in both, because those are the real colours of those products.

**Type.** One typeface, Host Grotesk: heavy and tight when large, normal when small. Trackr's demo uses Big Shoulders,
because Trackr does. Both are served from this site, not from Google.

The full system is in [DESIGN.md](../DESIGN.md).

---

## 16. When something is missing

The site is built so that each of these still gives a complete page:

| If… | Then… |
|---|---|
| JavaScript is off | All text, links and photos are there, and every part is in its app. The demos show but don't respond |
| You asked your system for less motion | Nothing flies, nothing holds, nothing scrolls smoothly. The demos still work |
| The browser has no scroll-driven animation | Path and What I believe stand still, finished |
| GitHub is down | The last known calendar stays, or the section is left out |
| ListenBrainz is down | The last known song stays, or the hand-written albums show |
| An album has no cover | A drawn record takes its place |
| You use only a keyboard | Everything can be reached, with a visible ring around where you are |
| You use a screen reader | The floating pictures are skipped. The real parts, with their labels, are in their apps |

---

## 17. Privacy and security

- **Nothing tracks you.** There is no analytics, and the site sets no cookies. The only thing it keeps in your
  browser is light or dark.
- **Your browser only talks to this site.** Fonts, covers and live data all come through it, and a security header
  (the Content Security Policy) blocks anything else.
- **Secrets can't leak into the page.** Every file that uses one starts with `import 'server-only'`. If one were
  ever used in browser code, the build would fail.
- **Only public things are shown.** The commit calendar is the one anyone sees on my GitHub profile. If Strava is turned on, only activities visible to
  everyone, with 500 metres cut from both ends of each route, and drawn as a shape without coordinates.
- **The server has no open door.** The tunnel connects outwards to Cloudflare, so no port is open for the site.
- **The covers can't be abused.** The server only downloads covers of albums the site is showing.

---

## 18. Tests

- **Unit tests (267)** check the calculations: the routes of the parts, records, reading a typed task, the photo
  wall, trimming routes, and what happens when a service fails.
- **End-to-end tests** open the real site in a browser, at desktop and phone size, and use it as a person would. Some
  of what they check:
  - every section fits the screen at five laptop and desktop sizes;
  - every part is home by the time its app is on screen, and none crosses the words;
  - no words are too small to read;
  - nothing lies on top of a link or button;
  - every demo does what it should.

Many of these exist because that exact thing once went wrong.

---

## 19. How it runs and gets deployed

The site is one Docker container on an Oracle Cloud server, limited to 512 MB of memory. To deploy, I push to `main`.
The rest happens by itself:

1. GitHub runs the checks: types, lint, formatting and the unit tests.
2. If they pass, GitHub builds the image, starts it once and sees that its pages answer.
3. It stores the image in GitHub's registry.
4. The server looks there every two minutes. When there is a new image, it pulls it and restarts the site with it.

If a check fails, nothing changes on the server. `/api/health` says which commit is running. To go back, the server can be
told to stay on an earlier commit. The SQLite file and the covers live outside the container, so they survive a deploy.

During a build the site doesn't call any service. The first visitor right after a deploy may therefore see the
fallback for a moment, and the next one sees live data.

Details: [deploy/production.md](../deploy/production.md).

---

## 20. Where to change what

| To change… | Go to |
|---|---|
| Any words | `content/`, using the [content guide](content-guide.md) to find the field |
| A project or its order | `content/projects/<name>.mdx` |
| A trip and its photos | the [Studio](studio.md), or `content/rides/<name>.mdx` and `public/rides/<name>/` by hand |
| The words and numbers in a demo | `content/demos.json` |
| A colour | `src/styles/tokens.css` |
| The size of headings | `type-huge` and the others in `src/app/globals.css` |
| Where a part hangs around the name | its `Anchor` in `src/components/work/Hero.tsx` |
| When a part leaves and how it travels | `TRAILS` in `src/lib/loose.ts` |
| How bouncy the parts are | `springStep` in the same file (stiffness 190, damping 21) |
| How slowly the photos on Life sink | `SINK` in the same file |
| How long Path and What I believe hold | `--stay` in `src/app/globals.css` |
| The photos around the title of Life | `HUNG` in `src/components/life/LifePage.tsx` |

After a change, run `pnpm typecheck && pnpm lint && pnpm format:check && pnpm test`, and `pnpm test:e2e` if a page
changed. Adding a whole new project with its own loose part is described step by step in
[DESIGN.md §13](../DESIGN.md#13-adding-to-it).

---

## 21. Questions people ask

**Is it a video, or 3D?**
Neither. They are ordinary HTML elements, moved with CSS transforms.

**Are the demos the real apps?**
No. They are small copies that run in your browser with example data. The orange button on a project leads to the real
one.

**Why no animation library?**
The site needs one spring and one route per part. That is a few hundred lines, which I can read and test, instead of a
dependency every visitor downloads.

**Does all that motion make it slow?**
It is built not to: it only moves things in the cheap way, stops when nothing moves, and Work takes about 0.55 MB
on first load.

**Is the music really live?**
Yes. When a song is playing, the record says "Now playing" and turns. Otherwise it says when I last played something.

**Why is there no database for the content?**
I am the only one who edits it. Files in git give me history, checks and an undo, with nothing to run. SQLite is only
for remembering live data.

**What was the hardest part?**
Restraint. An earlier version had a 3D room and a terminal, and another was a motorcycle ride in 3D. Both worked and
both were in the way of the work itself.

**How would you explain it in one sentence?**
"One detail from each app I built floats around my name, and as you scroll it flies into that app and starts
working."

---

## 22. Words used here

| Word | Meaning |
|---|---|
| **Hero** | The first screen of a page |
| **Loose part** | A detail of an app that floats around the name until its app arrives |
| **Slot, anchor** | Where a part belongs, and where it hangs at the top |
| **Component** | A reusable piece of the page, written in React |
| **Token** | A named colour or size |
| **Transform** | Moving, turning or resizing something without disturbing the rest of the page |
| **Spring** | A way to move that pulls towards a target, with a little overshoot |
| **Sticky** | Stays in place on screen while the section around it scrolls by |
| **Viewport units (`vw`, `svh`)** | 1% of the window's width, or of its height |
| **MDX** | Markdown that can use the site's own components |
| **Cache** | A saved answer, so the same question isn't asked again |
| **Fallback** | What is shown when the real thing isn't available |
| **Scrobbler** | A tool that logs each song you play |
