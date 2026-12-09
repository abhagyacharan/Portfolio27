# Live music: YouTube Music → ListenBrainz → the site

The record player in the room, the Music page and the home page can show what you are playing now
("Now playing") or the last thing you played ("Last played · 3h ago"). YouTube Music has no public
way to read that, so a free scrobbler logs each song to ListenBrainz, and the site reads your
public ListenBrainz listens by username. No API key, nothing to pay (ADR 0019).

```
YouTube Music ──(scrobbler logs each song)──> ListenBrainz ──(site reads, every minute)──> site
```

Without this, the site shows the first album in `content/music.json`, as it does now.

Menu and button names below may differ a little between app versions; the steps stay the same.

## 1. Make a ListenBrainz account (5 minutes)

ListenBrainz signs in with a MusicBrainz account (same non-profit, free).

1. Go to https://musicbrainz.org/register and create an account. Confirm the email they send.
2. Go to https://listenbrainz.org and choose **Sign in**. Sign in with the MusicBrainz account and
   allow ListenBrainz access when asked.
3. Note your **username** (shown top right, and in your profile address
   `https://listenbrainz.org/user/<username>/`). The site needs this.
4. Open https://listenbrainz.org/settings/ and copy your **user token** (a long string). The
   scrobblers need this. Treat it like a password: it lets an app add listens to your account.
   It never goes into the site or its `.env` files.

## 2. Log YouTube Music to ListenBrainz

Set up the places you actually listen. Both are free.

### On a computer (music.youtube.com in the browser): Web Scrobbler

1. Install **Web Scrobbler** from your browser's store (Chrome Web Store, Edge Add-ons or Firefox
   Add-ons; search "Web Scrobbler").
2. Open its settings (click the extension icon, then the gear, or right-click the icon →
   Options) and go to **Accounts**.
3. Under **ListenBrainz**, paste your user token and save. If Last.fm is listed as signed in, you
   can sign it out; it is not needed.
4. Play a song on https://music.youtube.com. The Web Scrobbler icon should show it recognised the
   track (click the icon to see title and artist; fix them there if they are wrong).
5. It counts a song as played after half of it (or 4 minutes) has played. "Now playing" is sent as
   soon as it starts.

### On an Android phone (the YouTube Music app): Pano Scrobbler

1. Install **Pano Scrobbler** from the Play Store.
2. Open it and add an account: choose **ListenBrainz** (not "Custom ListenBrainz", which is for
   self-hosted servers) and paste your user token.
3. Give it **notification access** when it asks (Android setting "Device & app notifications" or
   "Notification access"). This is how it sees what the YouTube Music app is playing.
4. In its settings, make sure **YouTube Music** is in the list of apps to scrobble from.
5. Recommended: Android Settings → Apps → Pano Scrobbler → Battery → **Unrestricted**, or Android
   may stop it in the background and miss songs.

### On an iPhone

There is no reliable way to scrobble the YouTube Music app on iOS. Listening there will not show
up; the computer and Android routes above do.

## 3. Check that ListenBrainz receives your songs

1. Play a song.
2. Open `https://listenbrainz.org/user/<username>/`. You should see it under **Playing now**,
   and in the listens list once it has played long enough.
3. Optional: open `https://api.listenbrainz.org/1/user/<username>/playing-now` in the browser.
   This is exactly what the site reads. While a song plays, `listens` has one entry.

If nothing appears, see Troubleshooting before going on.

## 4. Tell the site your username

### On your computer (local)

1. Open `.env.local` in the project folder (copy `.env.example` to `.env.local` if it does not
   exist).
2. Set the line:

   ```
   LISTENBRAINZ_USER=<username>
   ```

3. Restart the site (stop `pnpm dev` or `pnpm start` and start it again).
4. Play a song and open `/music` or the room: the record player
   shows **Now playing**. Type `play` in the room's terminal to see it there too.

### On the Oracle server (production)

1. On the server, add the same line `LISTENBRAINZ_USER=<username>` to the site's env file (see
   `deploy/production.md` for where it is).
2. Restart the container the way `deploy/production.md` describes.

This is a server change, so do it yourself (or ask Claude, which will check with you first).

## How fresh it is

- An open page asks the site for the track every 15 seconds (`/api/track`, `LiveTrack`), and the
  site asks ListenBrainz at most every 10 seconds (`src/server/listenbrainz.ts`), so a new song
  shows within about 15 to 25 seconds, without a reload. (The rest of the page still refreshes at
  most once a minute.)
- ListenBrainz clears "Playing now" by itself when the song ends; the site then shows "Last
  played" with the time.
- If ListenBrainz is down or slow, the site quietly shows the curated album instead. It never shows
  an error.
- The link on the track opens the YouTube Music page the song played on (Web Scrobbler sends it;
  Pano Scrobbler usually does not, so there is no link then).

## Album covers (automatic)

The site gets covers through ListenBrainz and the Cover Art Archive (ADR 0020); you do nothing.

- **The albums on `/music`** (and in the room, and on home while nothing plays) are your most
  played of the month once ListenBrainz has computed your stats (it does so about daily), and
  until then your most played in the last 100 songs. They appear once at least three albums have
  a cover; until then the site shows your hand-written list in `content/music.json`.
- **The square beside "Now playing"** shows the song's album cover. ListenBrainz matches a song
  to its album a few minutes after you play it, so a song you have played before gets its cover
  straight away; so does a new song from an album you have played.
- **Covers for songs you play for the first time** (optional): add your ListenBrainz user token
  (listenbrainz.org/settings, the same one as in your scrobbler) as `LISTENBRAINZ_TOKEN` in
  `.env.local` and in the server's env file, then restart. The site uses it only to ask
  ListenBrainz which album a song is on.
- Not every song has a cover: MusicBrainz is filled in by volunteers, and some film albums are
  missing. Those songs simply show no square. You can add a missing album at musicbrainz.org.
- The first time a cover is shown it can take ~10 seconds to arrive; after that the site serves
  its own copy (saved in `data/covers/`).

## Privacy

- Your ListenBrainz listens are public on your ListenBrainz profile anyway; the site shows only the
  latest one (title, artist, when).
- The site needs no token for music. If you add the optional `LISTENBRAINZ_TOKEN` (for covers of
  new songs), it stays on the server, is never logged and never reaches the browser.
- Covers are downloaded by the site's server and served from your own site, so visitors never
  contact archive.org or ListenBrainz.
- To pause it, turn the scrobbler off, or empty `LISTENBRAINZ_USER` and restart.

## Troubleshooting

| What you see | What to try |
|---|---|
| ListenBrainz shows nothing | Check the token was pasted whole (no spaces). In Web Scrobbler, click the icon: does it see the song? On Android, check notification access and battery settings. |
| Wrong title or artist | YouTube Music titles are messy (e.g. "Song (Official Video)"). Fix it in Web Scrobbler's popup; it remembers the fix. |
| ListenBrainz is right, the site is not | Wait two minutes and reload. Check `LISTENBRAINZ_USER` is spelled exactly like the profile address, and that you restarted the site after setting it. |
| The site still shows the curated album | That is the fallback: nothing playing and no listens yet, the username unset, or ListenBrainz unreachable. |
| Songs from the phone are missing | Android stopped Pano Scrobbler: set its battery use to Unrestricted. |
