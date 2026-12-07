# Phase 3: Live room (time of day and the terminal)

Status: done (2026-12-08; built without stop points, as the owner asked on 2026-12-07)
Started: 2026-12-07
PRD: [../prd.md](../prd.md) §5.2, §5.3, §8 · ADR: [0006](../adr/0006-react-three-fiber.md),
[0011](../adr/0011-shadcn-ui-components.md), [0012](../adr/0012-signal-design-system.md)

## 1. Goal

The room follows the clock in Hyderabad: the window's sky and the room's light change through four
looks across the day, with a corner label ("6:42 pm in Hyderabad") and a toggle to cycle the looks.
And the room gets a terminal: a keyboard-first overlay with a small set of commands that list,
open and print the site's content.

Not yet: live data (phase 4). Commands that will show live data (`git log`, `play`, `stats`) print
their fallbacks now, from the same functions phase 4 will feed.

## 2. In scope

### 2.1 Time of day (PRD §5.2)
- Pure logic in `src/lib/room/time-of-day.ts` (with tests):
  - `hyderabadClock(date)`: hours and minutes in `Asia/Kolkata` via `Intl.DateTimeFormat` (the
    visitor's own time zone never matters), and a formatted label ("6:42 pm").
  - Four looks: `morning` 06:00–10:00, `day` 10:00–16:30, `evening` 16:30–19:00, `night` 19:00–06:00.
  - `lookAt(minutes)`: the current look, the next one and a blend factor 0–1. Blends run over 40
    minutes centred on each boundary (eased), so 16:10 is pure day and 16:30 is half day, half evening.
  - Presets per look: sky (top, horizon colours; stars 0–1; sun or moon disc position and colour),
    hemisphere sky/ground colours and intensity, the window "sun" colour, intensity and position
    (low and long in the evening), the front fill, the desk lamp on/off intensity, monitor glow, neon
    and RGB strength. Night equals the current prototype values exactly.
  - `mixLook(a, b, t, out)`: interpolates into a reused object (no allocation per call).
- In the room:
  - `Lights.tsx` reads the target look and eases the lights toward it in `useFrame`, reusing `Color`
    objects; no new allocations per frame; settles and stops work when it reaches the target.
  - The window sky follows the look (gradient, stars fading in at night, the moon at night, a soft sun
    in the evening). Keep the skyline silhouette. Implementation free (shader uniforms or a redrawn
    canvas texture), as long as it redraws only when the look changes, not every frame.
  - The clock re-checks every 30 s (and when the tab becomes visible again).
- Store: `look` override in `src/room/store.ts`: `null` means follow the clock; `cycleLook()` goes
  auto → morning → day → evening → night → auto.
- Overlay `src/room/RoomCorner.tsx` (bottom-left of the room box, ink theme, Signal type):
  - The label `{time} in Hyderabad` (template in `content/pages.json`, `roomUi.clock`), in a `<time>`
    element, updated each minute; `aria-live` off (it's ambient, not news).
  - A toggle button: "Light: Auto" / "Light: Evening" (labels from content), `aria-pressed` not used;
    its accessible name says what clicking does next.
  - The terminal button (§2.2).
- Reduced motion: looks switch without easing; the toggle still works.
- Without WebGL: the still stays (it's the night look); the corner label still shows the time; the
  toggle is hidden (there is nothing to relight).

### 2.2 Terminal (PRD §5.3)
- Pure logic in `src/lib/terminal/` (with tests): tokenising, the command table, Tab completion
  (commands, then arguments: sections and project slugs), history (up/down), closest-command
  suggestion for unknown input (edit distance ≤ 2), and `run(input, data) → output lines + effect`.
  Effects are data, not side effects: `{ type: 'open', id }`, `{ type: 'navigate', href }`,
  `{ type: 'clear' }`, `{ type: 'close' }`.
- Commands (PRD §5.3, minus `photos/`, which phase 2 dropped):

  | Command | Output |
  |---|---|
  | `help` | the command list with one line each |
  | `ls` | `projects/ moves/ music/ now/ about/` |
  | `ls projects` | slug and one-liner per project |
  | `open <section or project>` | opens that object's panel (focuses the object) or navigates to `/projects/<slug>`; on pages without the room, navigates to the section page |
  | `cat now`, `now` | the now lines |
  | `whoami` | two lines: name, role and location |
  | `git log` | last 5 public commits; phase 3 prints the fallback line |
  | `play` | current or last track; phase 3 prints the first curated entry |
  | `stats` | Moves totals; phase 3 prints the fallback line |
  | `contact` | email (if set) and the live profile links |
  | `clear`, `exit` | clears; closes |

- Data: one server function `terminalData()` (`src/room/terminal/data.ts`, server-only) builds a plain
  serialisable object from the content loaders (sections, projects, now lines, whoami, contact,
  music) plus `gitLog`, `stats` and `play` fields that are fallbacks in this phase. Pages pass it in as
  a prop, like `roomPanels()`.
- UI `src/room/terminal/Terminal.tsx`: a modal dialog on Radix Dialog (focus trap, Esc, focus
  return), styled as Signal's ask console in the ink theme: rounded `radius-xl`, JetBrains Mono,
  a prompt line with a caret, the hint `try: ls · open projects · now · help` (from content). Output
  goes into a `role="log"` live region (polite). Max ~70% of the viewport height; scrolls inside.
- Opening it: the terminal button in the room corner, the `/` key (when focus is not in a text field
  and no dialog is open), or clicking the left monitor of the desk (the monitor gets its own hit that
  stops the desk's click; the desk hotspot button still opens the Projects panel, and the terminal
  stays reachable by keyboard through the corner button). `open` closes the terminal, then runs the
  effect.
- Words: all labels, the hint, help lines and fallback lines live in `content/pages.json` under a new
  `terminal` block, validated by Zod.

### 2.3 Tests
- Vitest for `time-of-day.ts` (zones, boundaries, blends, a date in another time zone) and every
  terminal command, completion, history and suggestions.
- Playwright: the corner label shows a time; the toggle cycles; `/` opens the terminal; `help`, `ls`,
  `open projects` (opens the Projects panel), `exit`; Esc returns focus; on phone width the terminal
  fits and works.

## 3. Out of scope
- Live GitHub, Strava and music data (phase 4); weather in the window (PRD §9).
- Any change to the room's objects or layout beyond the left monitor's extra hit.

## 4. Decisions taken by default
- **D1** 40-minute blends centred on each boundary.
- **D2** The terminal is modal (unlike panels): it takes the keyboard, so it traps focus.
- **D3** `/` opens the terminal only on pages with the room (`/`, `/room`).
- **D4** The look toggle is not saved between visits (no storage, no cookies).

### As built (differences from §2)
- The looks change the point lights (sun, window, front fill, desk lamp, monitor and neon glow) but
  not the glowing materials themselves: screens, the neon sign, keycaps and the RGB strip glow the
  same at noon and at night. It reads fine; an emissive factor per look is parked in `docs/ideas.md`.
- On phones the terminal is at most 52% of the screen tall (70% on desktop), so the on-screen
  keyboard does not cover the prompt.
- Hovering the left monitor does not lift the desk or show its "Projects" label, since a click there
  opens the terminal. The desk's hotspot button still opens Projects.

## 5. Done when
- The room shows the right look for the current Hyderabad time, blends near boundaries, and the
  toggle cycles all four and back to auto, at 60 fps with no per-frame allocations.
- The terminal works fully by keyboard and screen reader, every command in §2.2 does what it says,
  on desktop and phone.
- Checks and e2e pass; docs updated.

## Build plan

Order: wp1 ∥ wp2 → wp3.

### wp1: Time of day
Model: opus
Depends on: none
Files: `src/lib/room/time-of-day.ts` (+ test), `src/room/Lights.tsx`, `src/room/Shell.tsx`,
`src/room/store.ts`, `src/room/RoomCorner.tsx` (new), `src/room/LiveRoom.tsx` (mount RoomCorner),
`content/pages.json` + `src/content/schemas.ts` (`roomUi.clock`, `roomUi.light` labels only)
Do: §2.1. Leave a clearly marked spot in `RoomCorner` for the terminal button (a `children` slot).
Done when: §2.1 behaviour, tests, checks pass, screenshots of all four looks viewed.
Out of scope: the terminal.

### wp2: Terminal
Model: opus
Depends on: none
Files: `src/lib/terminal/**` (+ tests), `src/room/terminal/**` (new), `content/pages.json` +
`src/content/schemas.ts` (`terminal` block only)
Do: §2.2 except the wiring into the room (the button in RoomCorner, the `/` key listener and the
monitor hit), which wp3 does. Export `Terminal`, `TerminalLauncher` (the button), `useTerminalHotkey`
and a small terminal store (`src/room/terminal/store.ts`) so wiring is one line each.
Done when: the parser tests pass; the Terminal renders and works in isolation on a test route or
story-like page you delete afterwards; checks pass.
Out of scope: Lights, Shell, store.ts, LiveRoom.tsx, objects.

### wp3: Wiring, e2e, docs (orchestrator)
Depends on: wp1, wp2
Do: put the launcher in RoomCorner, the hotkey in LiveRoom, the left-monitor hit in GamingDesk, pass
`terminalData()` from `/` and `/room`; §2.3 e2e; review; docs.
