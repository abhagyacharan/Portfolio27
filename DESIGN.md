# Design system: Loose parts

How the site looks, reads and moves, and how to add to it without breaking it. Decision:
[ADR 0024](docs/adr/0024-loose-parts-no-3d.md). Product context: [PRODUCT.md](PRODUCT.md). The system
before this one, Signal, is kept in [docs/design/signal/](docs/design/signal/) for reference.

**Code is the source of truth.** Values here are copied from it:

| What | Where |
|---|---|
| Tokens: colours, spacing, corners, easing | `src/styles/tokens.css` |
| Type and layout utilities, animations | `src/app/globals.css` |
| Paths of the loose parts | `src/lib/loose.ts` |
| Components | `src/components/` ([list](#8-components)) |
| Every word on the site | `content/` ([content guide](docs/content-guide.md)) |

Contents: [1 The idea](#1-the-idea) · [2 Principles](#2-principles) · [3 Colour](#3-colour) ·
[4 Type](#4-type) · [5 Layout and spacing](#5-layout-and-spacing) · [6 Shape and depth](#6-shape-and-depth) ·
[7 Fitting the screen](#7-fitting-the-screen) · [8 Components](#8-components) · [9 Motion](#9-motion) ·
[10 Voice](#10-voice) · [11 Accessibility](#11-accessibility) · [12 Budgets](#12-budgets) ·
[13 Adding to it](#13-adding-to-it) · [14 What we do not do](#14-what-we-do-not-do) ·
[15 What guards it](#15-what-guards-it)

---

## 1. The idea

Every app has one small detail you would know it by: Ledge's orange button, Trackr's plate streak, a
graded answer in Mockr, a dish in CalorEase. Those details hang loose around the name, and as the page
scrolls each one goes into the app it came from and starts working. Life does the same with a photograph
from each trip. The site says its owner cares about small details; this is the proof.

## 2. Principles

1. **Two colours of its own, the rest from the work.** Paper and ink, then blue and orange. Anything else
   belongs to an app or a photograph.
2. **Show it working.** A demo you can press beats a screenshot, and a screenshot beats a claim.
3. **Complete at rest.** Every part, word and line is in its right place in the HTML. Motion only takes it
   away for a moment and brings it back.
4. **Seen whole.** One idea per screen, and all of it on that screen: on a laptop no section, project or
   trip is taller than the page under the header.
5. **One width.** The header, headings, demos, blocks of colour and the footer all share the same left and
   right edges.
6. **One loud thing per screen.** If two things on a screen want attention, one of them has to go.

## 3. Colour

The site is **dark until someone picks light** (`src/lib/theme.ts`; the system setting is not asked). The
choice is kept in `localStorage`. The class `dark` on `<html>` swaps the tokens.

### Paper and ink

| Token | Light | Dark | Use | Contrast on `bg` (light / dark) |
|---|---|---|---|---|
| `bg` | `#ececea` | `#1b1b19` | the page: a warm slate in the dark, not black | |
| `surface` | `#ffffff` | `#262624` | a raised piece | |
| `sunk` | `#dfdfdc` | `#30302d` | a pressed-in piece, a photo still loading | |
| `ink` | `#121211` | `#f4f4f1` | words, the name, the initials | 15.8 / 15.7 |
| `ink-soft` | `#3a3a37` | `#d6d6d0` | descriptions, lead lines | 9.6 / 11.8 |
| `label` | `#4d4d49` | `#c4c4be` | the labels of a ruled list | 7.2 / 9.8 |
| `muted` | `#61615c` | `#a3a39c` | year and stack, links at rest, the page you are not on | 5.3 / 6.8 |
| `line` | ink at 14% | paper at 16% | hairlines, the edge of a dark thing on a dark page | |
| `line-strong` | ink at 40% | paper at 42% | the rules of a list, the edge of a quiet button | |
| `on-ink` | `#ffffff` | `#1b1b19` | words on ink | |

### Blue and orange

| Token | Light | Dark | Use |
|---|---|---|---|
| `blue` | `#0b63ce` | `#5c9dff` | Work in the header, the arrow after a title, marked words, focus rings (4.8 / 6.3) |
| `orange` | `#ec420f` | `#ff6a3d` | one word of a heading; **large type only**, it is 3.3:1 on paper |
| `orange-text` | `#bd350a` | `#ff6a3d` | orange in small words: Life in the header, a marked word (4.8 / 6.1) |
| `press`, `press-on`, `press-hover` | `#0b63ce`, `#ffffff`, `#084a9b` | same | the main button, selected text |
| `field`, `on-field`, `on-field-soft` | `#0b63ce`, `#ffffff`, `#e4edfb` | same | the blue block of What I believe (5.7 and 4.8) |
| `field-hi` | `#3f8ef0` | same | the paler blue in the footer's gradient |
| `signal`, `signal-hover`, `on-signal` | `#ff4a1c`, `#ff6b3d`, `#121211` | same | Live site buttons and the turntable (5.6) |
| `night`, `on-night` | `#0b0b0d`, `#ffffff` | same | the footer's words and its round button |
| `vinyl`, `arm` | `#100f0f`, `#f4f4f1` | same | the record and its arm |

Rules:

- **Blue is Work and orange is Life**, in the header and nowhere else as a code.
- One word of a heading is orange, never two. Not every heading has one.
- On `signal`, words are ink, never white (white on it is 3.4:1).
- One block of colour per screen: blue on Work, orange on Life, the gradient at the end of both.
- No hex in a component. If a colour is missing, add a token.
- To go back to black and white, set the tokens under "Two colours" in `tokens.css` to the ones named beside
  them, and drop the dark-mode `blue` and `orange`.

### The footer's gradient

`.footer-art`: near-black, blue rising from the lower left, a paler blue in the top left corner, orange
glowing from the lower right, and a faint grain (an SVG noise tile) so it does not band. The same in light
and dark. Words on it are white; the lowest contrast measured is 5.2:1.

### The apps' own colours

`ledge-*`, `trackr-*`, `mockr-*` and `calorease-*` are the colours of the real apps. They are the same in
light and dark, and are only used inside that app's demo, its loose parts, and its dot under Tools.

The share images copy a few colours into `src/components/og/OgFrame.tsx`, because the image renderer cannot
read CSS variables. Change them there too.

## 4. Type

**Host Grotesk** for everything: tight and heavy when large, normal when small. **Big Shoulders**
(`font-trackr`) appears only inside Trackr, which is set in it. Both are self-hosted by `next/font`.

| Utility | Size | Weight | Line | Tracking | Use |
|---|---|---|---|---|---|
| `hero-name` | `min(12.6vw, 22svh, 200px)`; narrow: `max(60px, min(24vw, 13svh))` | 650 | 0.88 | -0.055em | the name |
| `life-title` | `min(9.4vw, 17svh, 148px)`; narrow: `16vw` | 650 | 0.9 | -0.055em | the title of Life |
| `type-huge` | `clamp(54px, min(10vw, 18svh), 164px)` | 650 | 0.88 | -0.055em | section headings |
| `type-big` | `clamp(46px, min(6.4vw, 11.5svh), 104px)` | 650 | 0.9 | -0.05em | names of projects and trips |
| `type-title` | `clamp(22px, 2vw, 30px)` | 600 | 1.12 | -0.025em | small titles |
| `type-lede` | `clamp(19px, 1.6vw, 24px)` | 450 | 1.36 | -0.014em | lead lines, the text of a ruled list |
| `hero-about` | `clamp(17px, min(1.45vw, 2.85svh), 24px)`; narrow: 17, then 20 px | 450 | 1.42 | -0.014em | who I am |
| `type-body` | 17 px; narrow: 16 px | 400 | 1.5 | -0.004em | running text |
| `type-small` | 15 px; narrow: 14 px | 400 | 1.4 | 0 | the footer's credit |

Sections that need a size of their own, always with a cap so they stop growing when their block does:

| Where | Size on a wide screen |
|---|---|
| Tools and Path headings | `clamp(54px, min(8vw, 15svh), 132px)` |
| What I believe heading | `min(9.4vw, 17svh, 180px)` |
| Mockr and CalorEase, side by side | `min(4.2vw, 8svh, 72px)` |
| "Say hello." | `min(17.6vw, 268px)` |
| Label of a ruled list | `clamp(26px, 2.3vw, 36px)`, 650 |
| Year and stack under a project | 15 px, `muted`, the year in 600 |

Rules:

- **Large sizes follow the height of the window as well as its width** (`vw` and `svh` in one `min()`), so a
  heading never pushes its section off a laptop screen. Every one of them has a cap in px.
- Large type has tight lines, so its box reaches over what is above it. A link right above a heading needs
  `relative z-1`.
- Headings balance their lines and paragraphs avoid widows (`text-wrap`, set for all in `globals.css`).
- Numbers that change or line up are tabular (`tabular-nums`, and every `<time>`).
- The arrow after a name stays on the line of its last word.
- The smallest words: 15 px on a wide screen, 14 px on a phone. Inside a shrunk demo, see §7.

## 5. Layout and spacing

**One breakpoint matters:** `desk`, 56.25rem (900 px). Below it is the phone and tablet layout, one column.
From 75rem (1200 px) Trackr and This portfolio stand beside their words, and Mockr and CalorEase share a row.
Tailwind's `sm` (640 px) is used for small steps on tablets.

**One width.** `wrap` puts `--wrap` on both sides: the gutter (20 px, 48 px from `desk`), or whatever centres
1400 px on a wide screen. Everything lines up on it, the blocks of colour and the footer too.

| Token | Value | Use |
|---|---|---|
| `--gutter` | 20 px; `desk`: 48 px | the least space at the sides |
| `--wrap` | `max(var(--gutter), (100vw - 1400px) / 2)` | the sides of everything |
| `--header` | 64 px; `desk`: `clamp(60px, 9svh, 76px)` | the fixed header, and what a section has to clear |
| `--block` | `clamp(20px, 2.2vw, 32px)` | corners of a block of colour |
| `--block-pad` | 20 px; `desk`: `clamp(36px, 3.6vw, 56px)` | room at the sides inside a block |

The rhythm down the page (Tailwind steps; 4 px each):

| Between | Narrow | Wide |
|---|---|---|
| One section and the next | `pt-32` (128) | `pt-44` (176); Currently `pt-40` |
| Things I've built, after the hero | `pt-28` | `pt-32` |
| Rides and trips, after the hero | `pt-28` | `pt-36` |
| A section that holds still, and what is above it | `mt-32` | `--hold-gap`: 6rem for Path, 4rem for What I believe (it is alone on the screen anyway); 176 when it does not hold |
| One project and the next | `gap-y-24` (96) | `gap-y-36` (144) |
| One trip and the next | `gap-28` (112) | `gap-36` (144) |
| "Things I've built" and Ledge | `mt-16` | `max(110px, 19svh)`: the parts travel through it |
| A project's words and its demo | `gap-7` | `gap-6` |
| The last section and the footer | `pb-32` or `pb-36` | `pb-44` (176), on every page |
| The footer, top and bottom inside | `pt-20`, `pb-6` | `min(8rem, 11svh)`, `pb-12` |

Rules: the same relation gets the same gap; items in a list are closer together than sections are; there is
more space above a heading than below it.

Order on the page: `z-1` a link over a tight heading, 25 a part in the air, 30 the header, 31 an initial on its
way into it, 50 a dialog and the skip link.

## 6. Shape and depth

- **Blocks** (What I believe, the turntable, an app's `stage`) have corners of `--block`. The footer stands on
  the bottom edge of the page, so only its top corners are round.
- **Photos** are `clamp(12px, 1.2vw, 18px)`; screenshots and the photo wall one step less.
- **Buttons** are 12 px. Round is for a control that is only an icon.
- Inside a demo the corners are the app's own.
- Depth comes from colour, not from shadows. `shadow-lift` is only for a piece that lies on top of something.
- Something as dark as the page it lies on gets a 1.5 px line (`edge`, or an outline in `line`).
- No borders around sections, no cards around text.

## 7. Fitting the screen

The usual page is **1536 by about 730**: a 1080p laptop at 125%, minus the browser's own bars. Design and test
at that height first.

- `tests/e2e/fit.spec.ts` measures every section at 1024 by 768, 1280 by 640, 1366 by 650, 1536 by 730 and
  1920 by 940. Phones scroll through a section.
- `.hero` is one screen high: the name and the parts, then who I am beside how to reach me. On a phone or
  tablet the words come first: name, role, links and all of `about` on the first screen.
- `.fit` wraps each demo. It is drawn at a fixed height (`--tall`) and shrunk or grown with `zoom` (0.66 to
  1.15) until it and its words (`--over`) fill the screen together. Both numbers are in `Projects.tsx`; change
  them when a demo or the words over it grow. `LooseParts.tsx` divides by that zoom when it moves a part.
- **Words come before fitting.** The smallest words inside a shrunk demo stay above 11 px on a small laptop
  and 12.5 px on the usual one (tested). If a demo would have to shrink below about 0.8, redraw it shorter.
- `.hold` and `.hold-still` keep a section in the middle of the screen for `--stay` (80svh) of scrolling while
  something happens in it. Only from `desk`, on windows at least 40rem tall, and not with reduced motion.
- The turntable (`--deck`) is what the header and its heading leave of the screen, from 430 to 640 px. All
  of the record is always inside it.

## 8. Components

### Shell (`src/components/shell/`)

| Piece | What it is |
|---|---|
| `SiteHeader` | Fixed, in the colour of the page. The initials lead to the top of Work; Work and Life; light or dark. The page you are on has its own colour, the other is `muted` until pointed at (`NavLink.tone`) |
| `ThemeToggle` | The new theme opens out in a circle from the button |
| `SiteFooter` | "Say hello." as large as it goes (it is the email link), every way out, back to top. On `.footer-art` |
| `HelloLine` | "hello" in ten languages once, the first time it is seen, then the line itself |

### Actions

There are three kinds, and no others:

| Utility | Look | Use |
|---|---|---|
| `button` | 48 px high, corners 12 px, 16 px in 600 | the main thing to do |
| `button button-live` (`LiveLink`) | the same in `signal` | the way to a running project |
| `button button-quiet` | the same with only an edge | a second choice, such as GitHub |
| `quiet-link` | words; a 2 px line comes in from the left when pointed at and leaves by the right | everything else |

- `--rule` sets the colour of a quiet link's line. Under the name the links are `muted` and turn to ink; the
  line is blue for Email me and orange for Resume.
- `FlyArrow` is the arrow of every link that leaves the site: it flies off to the top right and comes in again
  from the bottom left. A plain arrow (`→`) stays on the site.
- States: hover changes the colour or the line, press shrinks a button to 0.96, focus is a 2.5 px ring 3 px
  off in `--focus` (blue, or the colour of the words on a block).

### Words

| Piece | What it is |
|---|---|
| `Accented` | a heading with one orange word (`before`, `accent`, `after` in `content/`) |
| `Marked` | a paragraph with marked words: `*blue*` and `_orange_` |
| `Ruled`, `RuledRow` | label on the left, sentence on the right, a rule under each: Currently, Off the clock |

### Work (`src/components/work/`), in the order of the page

| Piece | What it is |
|---|---|
| `Hero` | The name, one loose part or more from each app around it, role and links, and `about` as one text that goes from quiet (what I did) to strong (what I want next). Role and text start on the same line |
| `Projects` | For each: name, year and stack, one line, the way to it, and its demo |
| `Tools` | The tools, large, with a dot for each project that uses them; choosing a project dims the rest |
| `Path` | One line from school to job to a dashed "What's next?", and the job descriptions under it with a rule between them. On a phone the line runs down and the descriptions sit in their stops |
| `Belief`, `FixMe` | The blue block. Four words start crooked and are put right one by one; the button has four things wrong, and each press fixes one |
| `Currently` | Now, and the latest public commit |

### Loose parts and demos (`src/components/parts/`)

- `Loose` is the slot of a part in its app. `Anchor` is where it hangs in the hero, with the same `id`. `--r` is
  its tilt and `--s` its size. The one in the hero is a picture; the real one is always in its slot in the HTML.
- `LooseParts` moves them (§9). There is one on each of the two pages.
- `data-frame` marks the whole app or trip a part belongs to: it has to be home when all of that is on screen.
- **Ledge:** the money, the tasks and the journal of one day. Tasks tick off, and a typed one is read for its
  day, time and `#list`. Holding the button "hears" an expense or a task and saves it only when told to.
- **Trackr:** four exercises, each with its line (record days in red), dials and sets. A logged set moves them.
- **Mockr:** three questions asked from lines of a resume, graded and scored.
- **CalorEase:** names the dish in a photo, then what it takes to burn it.
- **This portfolio:** the page in light and dark with a divider to drag.

The demos call nothing and save nothing. Their words and numbers are in `content/demos.json`.

### Life (`src/components/life/`)

| Piece | What it is |
|---|---|
| `LifePage` | The title with a photo from each trip around it (`HUNG` has the places), then the sections |
| `Trips` | A big name, its facts, and a row of photos at one height |
| `Turntable` | The orange block. What is playing now is on it, or was played last; pull another sleeve out of the crate and it goes on. Titles are never cut: a long one is set smaller, and what is in brackets goes on a line of its own (`src/lib/song.ts`) |
| `PhotoWall` | A trip's photos in two or three columns, each in the shortest one so far, cropped a little so that all columns end on one line (`src/lib/rides/wall.ts`). They open in a viewer |
| `Strava` | Totals and the last activities. Off until `life.showStrava` is true |

### Project pages and 404

- `ProjectPage` shows screenshots, never the demo: that is only on Work. The bar under them (`ScreenshotStrip`)
  has a dot for each between two arrows. Nothing lies over the screenshots themselves.
- `Door`: the 404. It does not open.

## 9. Motion

No animation library: CSS (much of it driven by scrolling) and one spring loop. Only transforms, opacity and
clip-path move.

| Token | Value | Use |
|---|---|---|
| `--ease` (`ease-out-soft`) | `cubic-bezier(0.2, 0.8, 0.2, 1)` | things that change or arrive |
| `--spring` (`ease-spring`) | a `linear()` curve with one overshoot | things that land or are pressed |

Usual lengths: 200 ms for a colour, 350 to 500 ms for a small move, 700 to 1000 ms for something large.

### The loose parts

- They pop in one after another, sway a little, and back away from the cursor. Clicking one in the air scrolls to
  its app.
- **On Work** each follows its own `Trail` (`TRAILS` in `src/lib/loose.ts`), so they can be followed by eye:

  | Order | Part | Leaves after scrolling | Then |
  |---|---|---|---|
  | 1 | CalorEase's dish | 0.02 of the screen's height | falls, and is found lying loose at its app |
  | 2 | Mockr's answer | 0.10 | the same |
  | 3, 4 | Trackr's streak and record | 0.24, 0.32 | the same |
  | 5, 6, 7 | Ledge's money, mood and button | 0.42, 0.48, 0.54 | never leave the screen: they travel in the strip the heading leaves free and lock into Ledge as it arrives |

  A fall takes 0.72 of a screen of scrolling (`FALL`), docking 0.44 (`DOCK`).
- **On Life** the photos sink slowly down the screen together, over about one screen of scrolling (`SINK`). The
  first can be followed all the way into its trip; the others wait under theirs.
- **On narrow screens** they leave by the nearest side and come back in level with their slot, so they never cross
  the words.
- Each part is home just before all of its app is on screen (`landAt`).

### The rest

- **Initials:** A, B and C are the name's own letters. Each stays in its word until that line reaches the header,
  then shrinks into it. On every other page they are simply there from the first frame.
- **Path:** while the page holds, an orange dot draws the line and each stop fills in as it passes.
- **What I believe:** while the page holds, the crooked words are put right, one per turn of the wheel.
- **Theme:** the new theme opens out from the switch.

### Rules

- Something tied to scrolling stays in sight from start to end. What leaves and comes back looks like two
  unrelated things.
- If it has to be seen while scrolling, the page holds still for it.
- Slow enough to follow. When in doubt, slower.
- `prefers-reduced-motion`: nothing leaves its place, nothing holds, no smooth scrolling. Without JavaScript the
  page is complete too. In a browser without scroll-driven animation those sections stand still, finished.

## 10. Voice

- First person, plain and specific. Short sentences. The owner's own words, not marketing.
- Sentence case for headings and buttons.
- Buttons say what happens: "Live site", "Email me", "Resume".
- No invented numbers, clients or testimonials. The numbers in demos are made up for the demo or come from the
  apps' demo accounts, and are never presented as real use.
- No label above a heading to announce it. The heading is enough.

## 11. Accessibility

- WCAG AA contrast, measured in both themes and on every block of colour.
- The parts in the hero are pictures (`aria-hidden`, `inert`). The working ones are named groups with real buttons.
- Everything works by keyboard, and nothing is reachable only through an animation or a demo. A skip link comes
  first.
- Targets are 44 px. A link that looks smaller has an invisible area around it (`before:absolute`).
- Words split for animation keep real spaces between them.
- "hello" in other languages is hidden from screen readers; they get the line itself.

## 12. Budgets

Work is about 0.55 MB on first load, of which 0.2 MB is script (measured 2026-12-26). No layout shift. Scrolling
stays at 60 frames a second. Do not animate `background-size` on a gradient: it cost one 220 ms frame.

## 13. Adding to it

**A project with loose parts:**

1. Write `content/projects/<slug>.mdx` ([content guide](docs/content-guide.md)).
2. Put its colours in `tokens.css` as `<app>-*`, and expose them under `@theme` in `globals.css`.
3. Draw its demo in `src/components/parts/<app>.tsx`, on a `stage`, about 440 to 610 px tall. Its words go in
   `content/demos.json`, checked by `src/content/demos.ts`.
4. Wrap the detail people will know it by in `<Loose id="<app>-<part>">`, and hang an `<Anchor>` with the same id
   in `Hero.tsx`.
5. In `Projects.tsx`, give it a layout, a `TALL`, and its place in the switch.
6. Give the part a `Trail` in `src/lib/loose.ts`. The last app on the page leaves the hero first.
7. Add its dot in `Tools.tsx`, then run the e2e tests.

**A project without a demo** needs only the first step and `placeholder: true`, and shows as "coming soon".

**A block of colour:** inside `wrap`, with `rounded-(--block)`, `px-(--block-pad)`, and `[--focus:…]` set to the
colour of its words.

**A section:** `wrap pt-32 desk:pt-44`, a `type-huge` heading, and its name in the list in `tests/e2e/fit.spec.ts`.

## 14. What we do not do

3D · glass and blur · labels above headings · section numbers · gradient text · a coloured bar down one side of a
box · rows of identical cards · icons as decoration · more than one orange word in a heading · copying another
portfolio's layout.

## 15. What guards it

| Test | Holds |
|---|---|
| `tests/e2e/fit.spec.ts` | every section fits the screen; parts are home in time; no words too small; photos keep off the title |
| `tests/e2e/parts.spec.ts` | the order the parts go in, that Ledge's stay in sight, every demo, the initials, reduced motion |
| `tests/e2e/site.spec.ts` | nothing lies over a link or button; nothing spills sideways; dark by default; no console errors |
| `src/lib/loose.test.ts` and its neighbours | the paths, the photo wall, song titles, tasks, the timeline |
