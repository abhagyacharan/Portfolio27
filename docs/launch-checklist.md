# Launch checklist (owner tasks)

## Next: automatic deploys and the Studio (2026-12-31)

- [ ] Merge `feat/studio-and-auto-deploy` into `main`.
- [ ] Move the VM over, once: [deploy/production.md §8](../deploy/production.md#8-moving-from-building-on-the-vm-once).
- [ ] Publish something small from the [Studio](studio.md), and see it say "It is live."

The rest of this page is the launch of phase 9. Where it says to run `deploy.sh`, merging is enough now.

What only the owner can do to put the new site (phase 9) live, in order. The site before it is already running at
abhagyacharan.xyz, so the domain, the tunnel and the server's settings are in place.

## 1. Merge

- [ ] Look through `/` and `/life` once more (`pnpm dev`), in dark and in light.
- [ ] Merge `feat/clean-redesign` into `main` and push `main`.

## 2. Deploy

Steps and rollback: [deploy/production.md](../deploy/production.md).

- [ ] On the VM: `cd ~/portfolio27 && ./deploy/deploy.sh`. It pulls `main`, builds, and waits until the site is healthy.
- [ ] No new settings are needed. `SITE_URL` stays `https://abhagyacharan.xyz` and `NOINDEX` stays empty.
- [ ] If something is wrong: `./deploy/deploy.sh --rollback` goes back to the image before this one.

## 3. Check it live

- [ ] `/` and `/life` open, and the header, footer and theme switch work.
- [ ] `/room`, `/about`, `/moves` and `/now` lead to the right place.
- [ ] The turntable shows what you are playing, and the crate has your albums with covers (up to a minute after
      the first visit).
- [ ] Commit history shows the calendar.
- [ ] Share a link in a chat app: the picture and title are the new ones. Chat apps keep old pictures for a while.

## 4. Real devices

Tested in Chromium, and in the engines of Safari (WebKit) and Firefox, at 34 sizes from the cover of a flip phone to
4K, foldables open, closed and turned. What a test browser cannot show is how smooth it is on the device itself.

- [ ] **A real phone** (Android Chrome, and iOS Safari if you can): scroll Work and Life once. Parts land smoothly,
      nothing jumps when the address bar hides, and the demos answer to touch.
- [ ] **The MacBook that showed the parts upside down**: they hang the right way up.
- [ ] **Safari and Firefox on a computer.** Where a browser has no scroll-driven animation, Path and What I
      believe should stand still and be complete.
- [ ] A laptop without a gaming GPU: scrolling stays smooth.

## 5. Afterwards

- [ ] Set phase 9 to live, with the date, in `CLAUDE.md` (Status) and the build log.
- [ ] Delete the branch once you are happy with it.

## Later: Strava

The section is built and off. To turn it on:

- [ ] Create an API app at strava.com/settings/api and authorise it once with the `activity:read` scope (not
      `read_all`: the site never needs "Only you" activities). Put `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET` and
      `STRAVA_REFRESH_TOKEN` in the server's `.env` ([deploy/production.md §3](../deploy/production.md#3-the-settings-file)).
- [ ] Set `life.showStrava` to `true` in `content/pages.json`, and `moves.empty.cta` to your profile if you want a link.
- [ ] Check which activities are visible to "Everyone": only those appear. An "Everyone" activity whose map you hid
      may still give its route to your own token, so make those "Followers" or "Only you".
- [ ] Route lines lose 500 m at each end. Raise `TRIM_M` in `src/server/strava.ts` if you often start from home on
      short loops.
- [ ] From then on `portfolio.db` in the `portfolio-data` volume holds the current Strava token. Losing it means
      authorising once more, nothing else.
- [ ] Read Strava's brand guidelines and API agreement as they are that day.

## Staging, if you keep it

- [ ] Set `NOINDEX=1` in its `.env`, so search engines skip it ([deploy/deploy.md](../deploy/deploy.md)).
