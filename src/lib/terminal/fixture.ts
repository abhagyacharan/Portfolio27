import { buildFs, collectLinks, type FsContent } from './files';
import type { TerminalData } from './types';

/** Made-up content for unit tests, shaped like what terminalData() reads from content/. */
export function fixtureContent(overrides: Partial<FsContent> = {}): FsContent {
  return {
    copy: {
      work: { heading: 'Work', row: '{role}, {org}', dates: '{start} – {end}', present: 'now' },
      education: {
        heading: 'Education',
        row: '{degree}, {school}, {place}',
        dates: '{start} – {end}',
      },
      contact: { heading: 'Contact' },
      project: { meta: '{year} · {stack}' },
      ride: [
        '{date} · {from} to {to} via {places}',
        '{distance} km · {duration} · {speed} km/h',
        'bike: {bike}',
      ],
      onRepeat: { heading: 'On repeat', row: '{title} by {artist}' },
      nowPlaying: {
        playing: 'now playing: {title} by {artist}',
        last: 'last played: {title} by {artist}, {when}',
      },
      now: { heading: 'Now', updated: 'updated {date}' },
    },
    owner: {
      name: 'Ada Lovelace',
      role: 'Engineer.',
      location: 'London',
      summary: 'I build engines.',
      story: 'First **paragraph**\nstill first.\n\n## Outside work\n\n- Riding\n- Music',
    },
    work: [{ role: 'Analyst', org: 'Engine Co', start: '2024-01', summary: 'Wrote programs.' }],
    education: [
      { degree: 'BSc Maths', school: 'Home School', place: 'London', start: '2020', end: '2024' },
    ],
    contact: [
      { label: 'Email', href: 'mailto:ada@example.com' },
      { label: 'GitHub', href: 'https://github.com/ada' },
    ],
    resume: '/resume.pdf',
    projects: [
      {
        slug: 'mockr',
        title: 'Mockr',
        oneLiner: 'Mock interviews.',
        year: 2025,
        stack: ['React', 'FastAPI'],
        links: [{ label: 'Live site', href: 'https://mockr.example.com' }],
        body: '## The problem\n\nPractice is generic.',
      },
      {
        slug: 'calorease',
        title: 'CalorEase',
        oneLiner: 'Food photos to nutrition.',
        year: 2024,
        stack: [],
        links: [],
        body: '',
      },
    ],
    rides: [
      {
        slug: 'srisailam',
        title: 'Hyderabad to Srisailam',
        date: '2026-10-04',
        from: 'Hyderabad',
        to: 'Srisailam',
        places: ['Achampet', 'Mannanur'],
        distanceKm: 232,
        duration: 330,
        avgSpeedKmh: 42.2,
        bike: 'Speed 400',
        body: 'The long one.',
      },
    ],
    strava: ['run  15.2 km this year', 'Powered by Strava'],
    onRepeat: [
      { title: 'Album 1', artist: 'Artist', href: 'https://music.example.com/1' },
      { title: 'Album 2', artist: 'Artist' },
    ],
    nowPlaying: { title: 'Song', artist: 'Band', playing: true, when: '' },
    now: { updated: '2026-12-07', status: 'Building a room', body: '- **Building:** a room' },
    targets: {
      about: { room: 'shelf', href: '/' },
      projects: { room: 'desk', href: '/#projects' },
      moves: { room: 'bike', href: '/life#rides' },
      music: { room: 'records', href: '/life#music' },
      now: { room: 'corkboard', href: '/#work-currently' },
    },
    ...overrides,
  };
}

/** Terminal data for unit tests: shaped like terminalData() output, with made-up content. */
export function terminalFixture(
  overrides: Partial<TerminalData> = {},
  content: Partial<FsContent> = {},
): TerminalData {
  const fs = buildFs(fixtureContent(content));
  return {
    ui: {
      button: 'Terminal',
      title: 'Terminal',
      description: 'A small shell.',
      inputLabel: 'Command',
      close: 'Close terminal',
      prompt: '{user}@{host}:{path}$',
      user: 'guest',
      host: 'room',
    },
    commands: [
      { name: 'ls', usage: 'ls [-la] [path...]', text: 'list directory contents' },
      { name: 'cd', usage: 'cd [dir]', text: 'change directory' },
      { name: 'help', usage: 'help', text: 'list commands' },
    ],
    messages: {
      notFound: 'command not found: {command}',
      didYouMean: 'did you mean: {suggestion}?',
      noSuchFile: '{command}: {path}: No such file or directory',
      lsNoSuch: "ls: cannot access '{path}': No such file or directory",
      cdNoSuch: 'cd: no such file or directory: {path}',
      cdNotDir: 'cd: not a directory: {path}',
      cdTooMany: 'cd: too many arguments',
      cdNoPrevious: 'cd: OLDPWD not set',
      notDir: '{command}: {path}: Not a directory',
      isDir: '{command}: {path}: Is a directory',
      badOption: "{command}: invalid option -- '{option}'",
      missingOperand: '{command}: missing operand',
      binary: '{command}: {path}: binary file',
      opening: 'opening {path}…',
      openNothing: '{command}: {path}: nothing opens this',
      manWhat: 'What manual page do you want?',
      manNone: 'No manual entry for {command}',
      manPage: ['{name} - {text}', 'usage: {usage}'],
      gitUsage: 'usage: git log',
      gitUnknown: "git: '{sub}' is not a git command",
      gitLine: '{sha}  {repo}  {message}  ({when})',
      play: 'playing: {title} by {artist}',
      readOnly: '{command}: Read-only file system',
      rmReadOnly: "rm: cannot remove '{path}': Read-only file system",
      redirect: 'read-only file system: {path}',
      pipe: 'pipes are not supported here',
      treeNoSuch: '{path} [error opening dir]',
      treeSummary: '{dirs}, {files}',
      directory: '{n} directory',
      directories: '{n} directories',
      file: '{n} file',
      files: '{n} files',
      date: '{weekday} {month} {day} {time} IST {year}',
    },
    eggs: {
      sudo: ['{user} is not in the sudoers file.'],
      rmRoot: ['nothing was removed'],
      editor: ['{command}: read-only'],
      ssh: ['ssh: already here'],
    },
    fallbacks: { gitLog: ['commits soon'], play: ['nothing playing'] },
    uname: { short: 'Linux', all: 'Linux room 6.8 aarch64 GNU/Linux' },
    fs,
    links: collectLinks(fs),
    play: { title: 'Album 1', artist: 'Artist' },
    gitLog: [],
    ...overrides,
  };
}
