# Launch checklist (owner tasks)

What only the owner can do before the site goes live, in order. Everything else is built. Tick
items as you go; the build log records when launch happened.

## 1. Review and merge

- [ ] Look through the local `main` branch (phases 0–5 are merged locally, nothing is pushed), run
      `pnpm dev`, and click through every page, the room, the panels and the terminal.
- [ ] Push `main` (and the feature branches if you want the history on GitHub).
- [ ] Decide on the proposed deploy change (branch `proposal/site-url-build-arg`): pass `SITE_URL`
      into the Docker build so the Open Graph image URLs are absolute and correct. Without it, link
      previews point at `localhost`. Merge it, or tell Claude what to change.

## 2. Real content (PRD §10)

Placeholders are marked with "Placeholder" in the files; the site hides placeholder links (`#`).

- [ ] 3–5 projects in `content/projects/*.mdx`: name, one-liner, problem, what you built, stack,
      links, 1–3 screenshots in `public/projects/<slug>/`, and a `cover` screenshot (shown in the
      hover preview on `/projects` and home). Remove `placeholder: true`.
- [ ] Rides in `content/rides/*.mdx`: title, date, from, to, places, distance, time, photos in
      `public/rides/<slug>/` and a short write-up. Delete the two sample rides
      (`placeholder: true`).
- [ ] `content/now.mdx`: building, learning, reading, looking for (and the "updated" date).
- [ ] `content/about.mdx`: the short story, education, what you care about.
- [ ] `content/music.json`: 6–10 albums or tracks, with cover images in `public/music/` if you
      have them.
- [x] `content/site.json`: email, GitHub, LinkedIn and X links (filled in, phase 6).
- [ ] `public/resume.pdf`.
- [ ] The terminal's words in `content/terminal.json` (help lines, messages, easter eggs): read them
      once in your own voice.
- [ ] Moves: the "Follow on Strava" link in `content/pages.json` → `moves.empty.cta`.

## 3. Accounts and secrets (for live data)

Put them in `.env.local` to try locally, then in the server's `.env` ([deploy/production.md §3](../deploy/production.md#3-the-settings-file)).

- [ ] GitHub: `GITHUB_USER`; optional `GITHUB_TOKEN` (fine-grained, public repositories read-only).
- [ ] Strava: create an API app at strava.com/settings/api; authorise it once with the
      `activity:read` scope (not `read_all`: the site never needs "Only you" activities) to get the
      first refresh token; set `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN`.
      Check which activities are "Everyone": only those appear, and route ends are trimmed ~500 m.
- [ ] Strava privacy, decide each (the code is built for the defaults; say if any should change):
  - An "Everyone" activity whose map you hid in Strava may still return its route to your own
    API token. The site would then draw that route's shape. Default: hide maps by making such
    activities "Followers" or "Only you".
  - The wall map in the room overlays your recent routes. Even trimmed, many routes from the same
    door can hint at the area they start from. Default: kept, since lines carry no coordinates or
    map tiles; say if you want it limited to rides, or off.
  - 500 m trimmed from each end: enough for most people; raise it if you start from home on short
    loops (`TRIM_M` in `src/server/strava.ts`).
  - Each activity's start date and time reach the page (shown as a date). Default: kept; say if you
    want only the day sent.
- [ ] Strava's brand guidelines and API agreement: check that the text credit "Powered by Strava"
      and the use of your own data on a public page are fine as of today (spec phase 4, D2).
- [ ] Music from YouTube Music (optional): YT Music has no API for what you play, so scrobble it to
      ListenBrainz (free, no key): make a ListenBrainz account, connect Web Scrobbler on desktop
      and/or Pano Scrobbler on Android with your ListenBrainz user token, then set
      `LISTENBRAINZ_USER`. The record player and `/music` then show your latest track. Step by step:
      `docs/music-setup.md`.
- [ ] Try it locally: `pnpm build && pnpm start`, open `/`, `/moves`, `/music`, then type
      `git log`, `stats` and `play` in the terminal.

## 4. Domain and production

- [ ] Choose the domain (PRD open question Q1) and add it to Cloudflare; turn on "Always Use
      HTTPS" and HSTS there (the app sends no HSTS header itself).
- [ ] Deploy on the Oracle VM: [deploy/production.md](../deploy/production.md).
- [ ] Staging, if you keep it: set `NOINDEX=1` in its `.env` so search engines skip it (robots.txt
      disallows everything and every response carries `X-Robots-Tag: noindex`; both read the
      setting at runtime).
- [ ] Production: `NOINDEX` empty; `SITE_URL` set to the domain.
- [ ] Share a link in a chat app and check the preview image and title.

## 5. Real devices

- [ ] Open the site on your phone (iOS Safari and Android Chrome if you can): the menu, the room
      (`/room`), a panel as a bottom sheet, the terminal with the keyboard open.
- [ ] On a laptop without a gaming GPU, open `/room` with Chrome DevTools → More tools → Rendering →
      "Frame rendering stats" on, and check it stays near 60 fps. Measured here on a GTX 1650:
      16.6 ms mean, 18 ms at the 95th percentile (build log, phase 5).

## 6. After launch

- [ ] Add the launch date and the live URL to CLAUDE.md (Status) and the build log.
- [ ] Back up `portfolio.db` weekly ([deploy/production.md §8](../deploy/production.md#8-back-up-the-data)).
