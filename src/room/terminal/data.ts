import 'server-only';
import { getMusic, getNow, getPages, getProjects, getSite } from '@/content';
import { isLiveHref } from '@/lib/links';
import { roomIdForHref } from '@/lib/room/links';
import { fillTemplate } from '@/lib/room/template';
import { displayHref, markdownLines } from '@/lib/terminal/lines';
import type { TerminalData, TerminalLink } from '@/lib/terminal/types';

const PROFILES = ['github', 'linkedin', 'x'] as const;

/**
 * Everything the room terminal prints, built from content/ on the server and passed to the client
 * as a plain prop (like roomPanels()). `gitLog` and `stats` stay empty until phase 4 fills them
 * from GitHub and Strava; the commands print their fallback lines until then.
 */
export function terminalData(): TerminalData {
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
    play: first
      ? {
          title: first.title,
          artist: first.artist,
          ...(isLiveHref(first.link) ? { href: first.link } : {}),
        }
      : null,
    gitLog: [],
    stats: [],
  };
}
