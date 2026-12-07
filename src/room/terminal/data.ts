import 'server-only';
import { getMusic, getNow, getPages, getProjects, getSite } from '@/content';
import { isLiveHref } from '@/lib/links';
import { timeAgo } from '@/lib/live/format';
import { formatKm } from '@/lib/live/strava';
import type { ActivityType } from '@/lib/live/types';
import { roomIdForHref } from '@/lib/room/links';
import { fillTemplate } from '@/lib/room/template';
import { displayHref, markdownLines } from '@/lib/terminal/lines';
import type { TerminalData, TerminalLink, TerminalTrack } from '@/lib/terminal/types';
import type { LiveData } from '@/server/live';

const PROFILES = ['github', 'linkedin', 'x'] as const;

/**
 * Everything the room terminal prints, built from content/ and live data on the server and passed
 * to the client as a plain prop (like roomPanels()). Without live data, `git log` and `stats`
 * print their fallback lines and `play` the first curated entry.
 */
export function terminalData(live: LiveData | null = null): TerminalData {
  const pages = getPages();
  const site = getSite();
  const copy = pages.terminal;
  const labels = pages.ui.links;

  const contact: TerminalLink[] = [];
  if (site.email) {
    contact.push({ label: labels.email, href: `mailto:${site.email}`, text: site.email });
  }
  for (const key of PROFILES) {
    const href = site.links[key];
    if (isLiveHref(href)) contact.push({ label: labels[key], href, text: displayHref(href) });
  }

  const first = getMusic()[0];
  const curated: TerminalTrack | null = first
    ? {
        title: first.title,
        artist: first.artist,
        ...(isLiveHref(first.link) ? { href: first.link } : {}),
      }
    : null;
  const track = live?.track;
  const moves = live?.moves;
  const strava = pages.live.strava;
  const types: ActivityType[] = ['run', 'ride', 'walk'];
  const name = `${site.name.accent} ${site.name.rest}`;

  return {
    ui: {
      button: copy.button,
      title: copy.title,
      description: copy.description,
      hint: copy.hint,
      prompt: copy.prompt,
      inputLabel: copy.inputLabel,
      close: copy.close,
    },
    help: copy.help,
    messages: copy.messages,
    fallbacks: copy.fallbacks,
    sections: copy.sections.map((section) => ({
      name: section.name,
      href: section.href,
      roomId: roomIdForHref(section.href, pages.roomUi.objects),
    })),
    // Placeholders are not real projects yet; the terminal only lists the real ones.
    projects: getProjects()
      .filter((project) => !project.placeholder)
      .map((project) => ({ slug: project.slug, oneLiner: project.oneLiner })),
    now: markdownLines(getNow().source),
    whoami: copy.whoami.map((line) =>
      fillTemplate(line, { name, role: site.role, location: site.location }),
    ),
    contact,
    play: track
      ? { title: track.title, artist: track.artist, ...(track.url ? { href: track.url } : {}) }
      : curated,
    gitLog: (live?.commits ?? []).map((commit) => ({
      repo: commit.repo,
      message: commit.message,
      timeAgo: timeAgo(commit.at),
      url: commit.url,
    })),
    stats: moves
      ? types
          .filter((type) => moves.allTime[type].count > 0)
          .map((type) =>
            fillTemplate(strava.stats, {
              type: strava.types[type],
              year: formatKm(moves.thisYear[type].distanceM),
              all: formatKm(moves.allTime[type].distanceM),
            }),
          )
          // The credit goes wherever Strava data appears (spec §2.3).
          .concat(strava.credit)
      : [],
  };
}
