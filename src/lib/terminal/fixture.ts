import type { TerminalData } from './types';

/** Terminal data for unit tests: shaped like terminalData() output, with made-up content. */
export function terminalFixture(overrides: Partial<TerminalData> = {}): TerminalData {
  return {
    ui: {
      button: 'Terminal',
      title: 'Terminal',
      description: 'Type a command.',
      hint: 'try: ls · open projects · now · help',
      prompt: 'guest@room:~$',
      inputLabel: 'Command',
      close: 'Close terminal',
    },
    help: [
      { usage: 'help', text: 'list commands' },
      { usage: 'ls', text: 'list sections' },
      { usage: 'open <name>', text: 'open a section or project' },
    ],
    messages: {
      unknown: 'command not found: {command}',
      suggest: 'did you mean {suggestion}?',
      notFound: 'no such section or project: {name}',
      openUsage: 'usage: open <section or project>',
      catUsage: 'usage: cat now',
      opening: 'opening {name}',
      play: 'on repeat: {title} by {artist}',
      noProjects: 'no projects yet',
    },
    fallbacks: {
      gitLog: ['commits soon'],
      stats: ['stats soon'],
      play: ['nothing playing'],
      contact: ['no links yet'],
    },
    sections: [
      { name: 'projects', href: '/projects', roomId: 'desk' },
      { name: 'moves', href: '/moves', roomId: 'bike' },
      { name: 'music', href: '/music', roomId: 'records' },
      { name: 'now', href: '/now', roomId: 'corkboard' },
      { name: 'about', href: '/about', roomId: 'shelf' },
    ],
    projects: [
      { slug: 'mockr', oneLiner: 'Mock interviews.' },
      { slug: 'calorease', oneLiner: 'Food photos to nutrition.' },
    ],
    now: ['Building: a room', 'Reading: a book'],
    whoami: ['Ada Lovelace', 'Engineer. Based in London.'],
    contact: [
      { label: 'Email', href: 'mailto:ada@example.com', text: 'ada@example.com' },
      { label: 'GitHub', href: 'https://github.com/ada', text: 'github.com/ada' },
    ],
    play: { title: 'Album 1', artist: 'Artist' },
    gitLog: [],
    stats: [],
    ...overrides,
  };
}
