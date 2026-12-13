import { fillTemplate } from '@/lib/room/template';
import { columns, displayHref, markdownText } from './lines';
import { HOME } from './path';
import type { FsDir, FsFile, FsNode, OpenTarget, TerminalLine } from './types';

/** Headings and templates the files are written with (content/terminal.json `files`). */
export type FileCopy = {
  work: { heading: string; row: string; dates: string; present: string };
  education: { heading: string; row: string; dates: string };
  contact: { heading: string };
  /** `{year}`, `{stack}`. */
  project: { meta: string };
  /** One line each: `{date}`, `{from}`, `{to}`, `{places}`, `{distance}`, `{duration}`, `{speed}`, `{bike}`. */
  ride: string[];
  onRepeat: { heading: string; row: string };
  nowPlaying: { playing: string; last: string };
  now: { heading: string; updated: string };
};

export type FsLink = { label: string; href: string };

/** The content the tree is written from, already read and validated on the server. */
export type FsContent = {
  copy: FileCopy;
  owner: { name: string; role: string; location: string; summary: string; story: string };
  work: { role: string; org: string; start: string; end?: string; summary: string }[];
  education: { degree: string; school: string; place: string; start: string; end: string }[];
  contact: FsLink[];
  /** The resume's URL, or null while there is none (then there is no resume.pdf). */
  resume: string | null;
  projects: {
    slug: string;
    title: string;
    oneLiner: string;
    year: number;
    stack: string[];
    links: FsLink[];
    body: string;
  }[];
  rides: {
    slug: string;
    title: string;
    date: string;
    from: string;
    to: string;
    places: string[];
    distanceKm: number;
    /** Minutes, if known. */
    duration?: number;
    avgSpeedKmh?: number;
    bike: string;
    body: string;
  }[];
  /** moves/strava.txt, or null without Strava data (then there is no such file). */
  strava: string[] | null;
  onRepeat: { title: string; artist: string; href?: string }[];
  /** music/now-playing.txt, or null without a live track. `when` is "3h ago" for a past one. */
  nowPlaying: {
    title: string;
    artist: string;
    href?: string;
    playing: boolean;
    when: string;
  } | null;
  now: { updated: string; status: string; body: string };
  /** Where `open` takes each part of the tree. */
  targets: Record<'about' | 'projects' | 'moves' | 'music' | 'now', OpenTarget>;
};

const text = (lines: readonly string[]): TerminalLine[] => lines.map((line) => ({ text: line }));
const link = (line: string, href?: string): TerminalLine =>
  href ? { text: line, href } : { text: line };

function file(name: string, lines: TerminalLine[], open?: OpenTarget): FsFile {
  return open ? { kind: 'file', name, lines, open } : { kind: 'file', name, lines };
}

function dir(name: string, children: FsNode[], open?: OpenTarget): FsDir {
  return open ? { kind: 'dir', name, children, open } : { kind: 'dir', name, children };
}

/** Blank line between groups of lines, none at the ends. */
function joinGroups(groups: TerminalLine[][]): TerminalLine[] {
  return groups
    .filter((group) => group.length > 0)
    .flatMap((group, index) => (index === 0 ? group : [{ text: '' }, ...group]));
}

/** Riding time as "5h 30m", "45m". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

/** Link rows ("github  github.com/ada"), each a link. */
function linkRows(links: readonly FsLink[]): TerminalLine[] {
  const rows = columns(links.map((l) => [l.label.toLowerCase(), displayHref(l.href)]));
  return rows.map((row, index) => link(row, links[index].href));
}

function homeFiles(content: FsContent): FsNode[] {
  const { copy, owner, targets } = content;
  const nodes: FsNode[] = [];

  nodes.push(
    file(
      'about.md',
      joinGroups([
        text([`# ${owner.name}`, owner.role, owner.location]),
        text([owner.summary]),
        text(markdownText(owner.story)),
      ]),
      targets.about,
    ),
  );

  nodes.push(
    file(
      'work.md',
      joinGroups([
        text([`# ${copy.work.heading}`]),
        ...content.work.map((row) =>
          text([
            fillTemplate(copy.work.row, { role: row.role, org: row.org }),
            fillTemplate(copy.work.dates, {
              start: row.start,
              end: row.end ?? copy.work.present,
            }),
            row.summary,
          ]),
        ),
      ]),
      targets.about,
    ),
  );

  nodes.push(
    file(
      'education.md',
      joinGroups([
        text([`# ${copy.education.heading}`]),
        ...content.education.map((row) =>
          text([
            fillTemplate(copy.education.row, {
              degree: row.degree,
              school: row.school,
              place: row.place,
            }),
            fillTemplate(copy.education.dates, { start: row.start, end: row.end }),
          ]),
        ),
      ]),
      targets.about,
    ),
  );

  nodes.push(
    file(
      'contact.md',
      joinGroups([text([`# ${copy.contact.heading}`]), linkRows(content.contact)]),
      targets.about,
    ),
  );

  if (content.resume) {
    nodes.push({
      kind: 'file',
      name: 'resume.pdf',
      lines: [],
      binary: true,
      open: { room: null, href: content.resume, newTab: true },
    });
  }

  nodes.push(
    dir(
      'projects',
      content.projects.map((project) =>
        file(
          `${project.slug}.md`,
          joinGroups([
            text([
              `# ${project.title}`,
              project.oneLiner,
              project.stack.length > 0
                ? fillTemplate(copy.project.meta, {
                    year: String(project.year),
                    stack: project.stack.join(', '),
                  })
                : String(project.year),
            ]),
            linkRows(project.links),
            text(markdownText(project.body)),
          ]),
          { room: null, href: `/projects/${encodeURIComponent(project.slug)}` },
        ),
      ),
      targets.projects,
    ),
  );

  const rides = content.rides.map((ride) =>
    file(
      `${ride.slug}.md`,
      joinGroups([
        text([`# ${ride.title}`]),
        text(
          copy.ride
            // A ride with no places listed leaves out the "via …" line.
            .filter((line) => ride.places.length > 0 || !line.includes('{places}'))
            // So does a ride with no riding time (its time and speed are unknown).
            .filter(
              (line) =>
                (ride.duration !== undefined || !line.includes('{duration}')) &&
                (ride.avgSpeedKmh !== undefined || !line.includes('{speed}')),
            )
            .map((line) =>
              fillTemplate(line, {
                date: ride.date,
                from: ride.from,
                to: ride.to,
                places: ride.places.join(', '),
                distance: String(ride.distanceKm),
                duration: ride.duration !== undefined ? formatDuration(ride.duration) : '',
                speed: String(ride.avgSpeedKmh ?? ''),
                bike: ride.bike,
              }),
            ),
        ),
        text(markdownText(ride.body)),
      ]),
      { room: null, href: `/life/${encodeURIComponent(ride.slug)}` },
    ),
  );
  const moves: FsNode[] = [dir('rides', rides, targets.moves)];
  if (content.strava) moves.push(file('strava.txt', text(content.strava), targets.moves));
  nodes.push(dir('moves', moves, targets.moves));

  const music: FsNode[] = [
    file(
      'on-repeat.md',
      joinGroups([
        text([`# ${copy.onRepeat.heading}`]),
        content.onRepeat.map((entry) =>
          link(
            `- ${fillTemplate(copy.onRepeat.row, { title: entry.title, artist: entry.artist })}`,
            entry.href,
          ),
        ),
      ]),
      targets.music,
    ),
  ];
  const playing = content.nowPlaying;
  if (playing) {
    const line = fillTemplate(playing.playing ? copy.nowPlaying.playing : copy.nowPlaying.last, {
      title: playing.title,
      artist: playing.artist,
      when: playing.when,
    });
    music.push(file('now-playing.txt', [link(line, playing.href)], targets.music));
  }
  nodes.push(dir('music', music, targets.music));

  nodes.push(
    file(
      'now.md',
      joinGroups([
        text([
          `# ${copy.now.heading}`,
          fillTemplate(copy.now.updated, { date: content.now.updated }),
          content.now.status,
        ]),
        text(markdownText(content.now.body)),
      ]),
      targets.now,
    ),
  );

  return nodes;
}

/**
 * The terminal's whole tree from `/`: `/home/guest` (HOME, shown as `~`) holds the files written
 * from content. Read-only; nothing in it is not already on the site.
 */
export function buildFs(content: FsContent): FsDir {
  let node: FsDir = dir(HOME[HOME.length - 1], homeFiles(content), content.targets.about);
  for (let i = HOME.length - 2; i >= 0; i--) node = dir(HOME[i], [node]);
  return dir('', [node]);
}

/** Every outside link the files print (http(s) and mailto), without duplicates. */
export function collectLinks(root: FsDir): string[] {
  const found = new Set<string>();
  const visit = (node: FsNode) => {
    if (node.kind === 'dir') node.children.forEach(visit);
    else
      for (const line of node.lines) {
        if (line.href && /^(https?:|mailto:)/i.test(line.href)) found.add(line.href);
      }
  };
  visit(root);
  return [...found];
}
