import 'server-only';
import { stripMarks } from '@/lib/marks';
import {
  getAbout,
  getMusic,
  getNow,
  getPages,
  getProjects,
  getResumeHref,
  getRides,
  getSite,
  getTerminalCopy,
  type Ride,
} from '@/content';
import { isLiveHref } from '@/lib/links';
import { timeAgo } from '@/lib/live/format';
import { formatKm } from '@/lib/live/strava';
import type { ActivityType } from '@/lib/live/types';
import { roomIdForHref } from '@/lib/room/links';
import { fillTemplate } from '@/lib/room/template';
import { buildFs, collectLinks, type FsContent, type FsLink } from '@/lib/terminal/files';
import type { OpenTarget, TerminalData, TerminalTrack } from '@/lib/terminal/types';
import type { LiveData } from '@/server/live';

const PROFILES = ['email', 'github', 'linkedin', 'x'] as const;

/** The page each top-level part of the tree opens (its room object comes from the room copy). */
const SECTION_HREFS = {
  about: '/',
  projects: '/#projects',
  moves: '/life#rides',
  music: '/life#music',
  now: '/#work-currently',
} as const;

/** The short hash at the end of a GitHub commit URL. */
function shortSha(url: string | undefined): string | undefined {
  const match = url ? /\/commit\/([0-9a-f]{7,40})/i.exec(url) : null;
  return match ? match[1].slice(0, 7) : undefined;
}

/**
 * Everything the room terminal needs, built from content/ and live data on the server and passed
 * to the client as a plain prop (like roomPanels()). The virtual tree under `~` is written from the
 * same content the pages show; live files (moves/strava.txt, music/now-playing.txt) only exist
 * while their source has data, and `git log` prints its fallback without GitHub.
 */
export function terminalData(live: LiveData | null = null): TerminalData {
  const pages = getPages();
  const site = getSite();
  const copy = getTerminalCopy();
  const labels = pages.ui.links;

  const contact: FsLink[] = [];
  for (const key of PROFILES) {
    const href = site.links[key];
    if (isLiveHref(href)) contact.push({ label: labels[key], href });
  }

  const target = (href: string): OpenTarget => ({
    room: roomIdForHref(href, pages.roomUi.objects),
    href,
  });

  const moves = live?.moves;
  const strava = pages.live.strava;
  const types: ActivityType[] = ['run', 'ride', 'walk'];
  const stravaLines = moves
    ? types
        .filter((type) => moves.allTime[type].count > 0)
        .map((type) =>
          fillTemplate(strava.stats, {
            type: strava.types[type],
            year: formatKm(moves.thisYear[type].distanceM),
            all: formatKm(moves.allTime[type].distanceM),
          }),
        )
    : [];

  const liveTrack = live?.liveTrack;
  const now = getNow();
  const content: FsContent = {
    copy: copy.files,
    owner: {
      name: `${site.name.accent} ${site.name.rest}`,
      role: site.role,
      location: site.location,
      summary: stripMarks(site.about),
      story: getAbout().source,
    },
    work: site.work,
    education: site.education,
    contact,
    resume: getResumeHref(),
    // Placeholders are not real projects yet; the terminal only lists the real ones.
    projects: getProjects()
      .filter((project) => !project.placeholder)
      .map((project) => ({
        slug: project.slug,
        title: project.title,
        oneLiner: project.oneLiner,
        year: project.year,
        stack: project.stack,
        links: [
          { label: pages.ui.project.github, href: project.links.github },
          { label: pages.ui.project.live, href: project.links.live },
        ].filter((link): link is FsLink => isLiveHref(link.href)),
        body: project.source,
      })),
    // Sample rides are labelled on the pages; the terminal lists only the real rides (trips and
    // outings stay on the site, which has their photos).
    rides: getRides()
      .filter((ride): ride is Ride => ride.kind === 'ride' && !ride.placeholder)
      .map((ride) => ({
        slug: ride.slug,
        title: ride.title,
        date: ride.date,
        from: ride.from,
        to: ride.to,
        places: ride.places,
        distanceKm: ride.distanceKm,
        duration: ride.duration,
        avgSpeedKmh: ride.avgSpeedKmh,
        bike: ride.bike,
        body: ride.source,
      })),
    // The credit goes wherever Strava data appears (phase 4 spec §2.3).
    strava: stravaLines.length > 0 ? [...stravaLines, strava.credit] : null,
    onRepeat: getMusic().map((entry) => ({
      title: entry.title,
      artist: entry.artist,
      ...(isLiveHref(entry.link) ? { href: entry.link } : {}),
    })),
    nowPlaying: liveTrack
      ? {
          title: liveTrack.title,
          artist: liveTrack.artist,
          ...(liveTrack.url ? { href: liveTrack.url } : {}),
          playing: liveTrack.nowPlaying,
          when: liveTrack.playedAt ? timeAgo(liveTrack.playedAt) : '',
        }
      : null,
    now: { updated: now.updated, status: now.status, body: now.source },
    targets: {
      about: target(SECTION_HREFS.about),
      projects: target(SECTION_HREFS.projects),
      moves: target(SECTION_HREFS.moves),
      music: target(SECTION_HREFS.music),
      now: target(SECTION_HREFS.now),
    },
  };
  const fs = buildFs(content);

  const first = getMusic()[0];
  const curated: TerminalTrack | null = first
    ? {
        title: first.title,
        artist: first.artist,
        ...(isLiveHref(first.link) ? { href: first.link } : {}),
      }
    : null;
  const track = live?.track;

  return {
    ui: {
      button: copy.button,
      title: copy.title,
      description: copy.description,
      inputLabel: copy.inputLabel,
      close: copy.close,
      prompt: copy.prompt,
      user: copy.user,
      host: copy.host,
    },
    commands: copy.commands,
    messages: copy.messages,
    eggs: copy.eggs,
    fallbacks: copy.fallbacks,
    uname: copy.uname,
    fs,
    links: collectLinks(fs),
    play: track
      ? { title: track.title, artist: track.artist, ...(track.url ? { href: track.url } : {}) }
      : curated,
    gitLog: (live?.commits ?? []).map((commit) => {
      const sha = shortSha(commit.url);
      return {
        ...(sha ? { sha } : {}),
        repo: commit.repo,
        message: commit.message,
        timeAgo: timeAgo(commit.at),
        url: commit.url,
      };
    }),
  };
}
