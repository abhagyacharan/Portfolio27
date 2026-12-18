import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';

// `server-only` throws outside React Server Components; stub it for unit tests.
vi.mock('server-only', () => ({}));

import {
  defaultRoot,
  getFeaturedProjects,
  getProject,
  getProjects,
  getRide,
  getRides,
  getTerminalCopy,
  loadAbout,
  loadMusic,
  loadNow,
  loadPages,
  loadProjects,
  loadRides,
  loadSite,
  loadTerminalCopy,
} from './loaders';

const root = defaultRoot();

describe('real content', () => {
  it('loads site.json', () => {
    const site = loadSite(root);
    expect(site.name.accent).toBe('Aela');
    expect(site.links.email).toBe('mailto:a.bhagyacharan@gmail.com');
    expect(site.links.github).toBe('https://github.com/abhagyacharan');
    expect(site.work[0]?.org).toBe('Accenture');
    expect(site.education).toHaveLength(1);
  });

  it('loads now.mdx with an ISO date string', () => {
    const now = loadNow(root);
    expect(now.updated).toBe('2026-12-09');
    expect(now.source).toContain('Building');
  });

  it('loads about.mdx', () => {
    const about = loadAbout(root);
    expect(about.title).toBe('About');
    expect(about.source).toContain('Placeholder');
    expect(about.source).not.toContain('Outside work');
  });

  it('loads six music entries', () => {
    const music = loadMusic(root);
    expect(music).toHaveLength(6);
    expect(music[0]).toMatchObject({ title: 'Album 1', kind: 'album' });
  });

  it('sorts projects by order and derives slugs from file names', () => {
    const projects = loadProjects(root);
    expect(projects.map((p) => p.slug)).toEqual([
      'ledge',
      'trackr',
      'this-portfolio',
      'mockr',
      'calorease',
      'health-insurance-rag',
    ]);
    expect(projects.map((p) => p.order)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(projects.filter((p) => p.placeholder).map((p) => p.slug)).toEqual([
      'health-insurance-rag',
    ]);
    expect(projects.filter((p) => !p.placeholder).every((p) => p.featured)).toBe(true);
  });

  it('loads the Work and Life copy', () => {
    const pages = loadPages(root);
    expect(pages.work.currently.map((row) => row.label)).toEqual([
      'Building',
      'Also building',
      'Looking for',
    ]);
    expect(pages.life.title.accent).toBe('screen');
    expect(pages.life.hobbies.length).toBeGreaterThan(0);
    expect(pages.ui.footer.pages.work).toBe('Work');
  });

  it('loads pages.json with accent titles and defaults', () => {
    const pages = loadPages(root);
    expect(pages.now.title).toEqual({ before: "What I'm doing ", accent: 'now', after: '' });
    expect(pages.home.timeline.present).toBe('now');
    expect(pages.moves.rides.stravaHeading).toBe('Also on Strava');
    expect(pages.moves.empty.heading).toBe('Live from Strava soon');
    expect(pages.room.imageAlt.length).toBeGreaterThan(0);
  });

  it('has room copy for every object in the room', async () => {
    const { ROOM_OBJECT_IDS } = await import('@/lib/room/ids');
    const { roomUi } = loadPages(root);
    expect(Object.keys(roomUi.objects).sort()).toEqual([...ROOM_OBJECT_IDS].sort());
    expect(roomUi.objects.desk).toMatchObject({ label: 'Work', href: '/#projects' });
    expect(roomUi.objects.bike.thing).toBe('the motorcycle');
    expect(roomUi.hotspotLabel).toContain('{label}');
    expect(roomUi.backlink).toContain('{thing}');
  });

  it('rejects room copy without the hotspot label placeholder', () => {
    const valid = loadPages(root);
    const broken = { ...valid, roomUi: { ...valid.roomUi, hotspotLabel: 'Open' } };
    const dir = mkdtempSync(path.join(tmpdir(), 'content-room-'));
    try {
      writeFileSync(path.join(dir, 'pages.json'), JSON.stringify(broken));
      expect(() => loadPages(dir)).toThrow(/pages\.json.*roomUi\.hotspotLabel/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('gives every project a cover and screenshots that exist in public/', () => {
    for (const project of loadProjects(root)) {
      if (!project.placeholder) expect(project.cover).toMatch(`/projects/${project.slug}/`);
      for (const src of [project.cover, ...project.screenshots.map((shot) => shot.src)]) {
        expect(existsSync(path.join(process.cwd(), 'public', src)), src).toBe(true);
      }
    }
  });

  // Rides are the owner's own content and change often: check how they load, not which ones exist.
  it('loads rides newest first with computed average speed and existing images', () => {
    const rides = loadRides(root);
    expect(rides.length).toBeGreaterThan(0);
    // Numbered entries first, in order; the rest newest first.
    const numbered = rides.filter((ride) => ride.order !== undefined).map((ride) => ride.order!);
    expect(numbered).toEqual([...numbered].sort((a, b) => a - b));
    expect(rides.slice(0, numbered.length).every((ride) => ride.order !== undefined)).toBe(true);
    const dates = rides.filter((ride) => ride.order === undefined).map((ride) => ride.date);
    expect(dates).toEqual([...dates].sort().reverse());
    for (const ride of rides) {
      if (ride.kind === 'ride' && ride.duration) {
        expect(ride.avgSpeedKmh).toBeCloseTo(ride.distanceKm / (ride.duration / 60), 1);
      }
      if (ride.kind === 'ride' && !ride.duration) {
        expect(ride.avgSpeedKmh).toBeUndefined();
      }
      // Every picture a ride names must be in public/, or the page shows a broken image.
      for (const image of [ride.cover, ...ride.photos]) {
        expect(existsSync(path.join(process.cwd(), 'public', image.src)), image.src).toBe(true);
      }
    }
  });

  it('loads the terminal copy from terminal.json', () => {
    const copy = getTerminalCopy();
    expect(copy.commands.map((command) => command.name)).toContain('cd');
    expect(copy.prompt).toContain('{path}');
    expect(copy.files.ride.length).toBeGreaterThan(0);
  });

  it('exported loaders read the default root', () => {
    expect(getProjects()).toHaveLength(6);
    expect(getFeaturedProjects()).toHaveLength(5);
    expect(getProject('mockr')?.title).toBe('Mockr');
    expect(getProject('nope')).toBeNull();
    expect(getRides().length).toBeGreaterThan(0);
    const [firstRide] = getRides();
    expect(getRide(firstRide!.slug)?.title).toBe(firstRide!.title);
    expect(getRide('nope')).toBeNull();
  });
});

describe('invalid content', () => {
  const tmp = mkdtempSync(path.join(tmpdir(), 'content-test-'));
  afterAll(() => rmSync(tmp, { recursive: true, force: true }));

  it('names the file and field when a required field is missing', () => {
    mkdirSync(path.join(tmp, 'projects'), { recursive: true });
    writeFileSync(
      path.join(tmp, 'projects', 'broken.mdx'),
      '---\ntitle: "Broken"\nyear: 2025\nstack: []\nlinks: {}\norder: 1\n---\n\nBody\n',
    );
    expect(() => loadProjects(tmp)).toThrow(/broken\.mdx.*oneLiner/);
  });

  it('names the file and nested field for json', () => {
    writeFileSync(path.join(tmp, 'site.json'), JSON.stringify({ name: { accent: 'A' } }));
    expect(() => loadSite(tmp)).toThrow(/site\.json.*name\.rest/);
  });

  it('names the page and field when pages.json is incomplete', () => {
    const valid = loadPages(root);
    const broken = { ...valid, now: { ...valid.now, title: { before: 'On ' } } };
    writeFileSync(path.join(tmp, 'pages.json'), JSON.stringify(broken));
    expect(() => loadPages(tmp)).toThrow(/pages\.json.*now\.title\.accent/);
  });

  it('rejects a malformed date', () => {
    writeFileSync(path.join(tmp, 'now.mdx'), '---\nupdated: "soon"\nstatus: x\n---\n\nBody\n');
    expect(() => loadNow(tmp)).toThrow(/now\.mdx.*updated/);
  });

  it('rejects terminal copy missing a command or a placeholder', () => {
    const valid = loadTerminalCopy(root);
    const noCd = { ...valid, commands: valid.commands.filter((c) => c.name !== 'cd') };
    writeFileSync(path.join(tmp, 'terminal.json'), JSON.stringify(noCd));
    expect(() => loadTerminalCopy(tmp)).toThrow(/terminal\.json.*commands.*every command/);
    const noPath = { ...valid, prompt: '{user}@{host}$' };
    writeFileSync(path.join(tmp, 'terminal.json'), JSON.stringify(noPath));
    expect(() => loadTerminalCopy(tmp)).toThrow(/terminal\.json.*prompt.*\{path\}/);
  });
});

describe('rides', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'content-rides-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const doc = (...fields: string[]) =>
    [
      '---',
      'title: A',
      'date: 2026-01-02',
      'from: X',
      'to: Y',
      'places: []',
      'cover: { src: /rides/a/cover.svg, alt: x }',
      ...fields,
      '---',
      '',
      'Body',
      '',
    ].join(String.fromCharCode(10));

  it('returns no rides without a rides folder', () => {
    expect(loadRides(dir)).toEqual([]);
  });

  it('applies defaults and keeps a given average speed', () => {
    mkdirSync(path.join(dir, 'rides'));
    writeFileSync(
      path.join(dir, 'rides', 'a.mdx'),
      doc('distanceKm: 100', 'duration: 120', 'avgSpeedKmh: 61.2'),
    );
    const [ride] = loadRides(dir);
    expect(ride).toMatchObject({
      kind: 'ride',
      avgSpeedKmh: 61.2,
      photos: [],
      placeholder: false,
      bike: 'Triumph Speed 400',
    });
  });

  it('loads a trip with its place and dates, without ride numbers', () => {
    mkdirSync(path.join(dir, 'rides'), { recursive: true });
    writeFileSync(
      path.join(dir, 'rides', 't.mdx'),
      [
        '---',
        'kind: trip',
        'title: T',
        'date: 2026-03-01',
        'endDate: 2026-03-03',
        'where: Goa',
        'cover: { src: /rides/t/cover.svg, alt: x }',
        '---',
        '',
        'Body',
      ].join(String.fromCharCode(10)),
    );
    const [trip] = loadRides(dir);
    expect(trip).toMatchObject({
      kind: 'trip',
      where: 'Goa',
      endDate: '2026-03-03',
      places: [],
    });
    expect(trip).not.toHaveProperty('avgSpeedKmh');
  });

  it('rejects a non-positive distance and names the field', () => {
    writeFileSync(path.join(dir, 'rides', 'b.mdx'), doc('distanceKm: 0', 'duration: 60'));
    expect(() => loadRides(dir)).toThrow(/b[.]mdx.*distanceKm/);
  });
});

describe('site email', () => {
  it('must be a mailto link', async () => {
    const { siteSchema } = await import('./schemas');
    const site = loadSite(root);
    expect(siteSchema.safeParse(site).success).toBe(true);
    const bad = { ...site, links: { ...site.links, email: 'a@b.test' } };
    expect(siteSchema.safeParse(bad).success).toBe(false);
  });
});

describe('music cover', () => {
  it('accepts a public/ path and rejects remote or relative ones', async () => {
    const { musicEntrySchema } = await import('./schemas');
    const entry = { title: 'A', artist: 'B', kind: 'album' as const };
    expect(musicEntrySchema.safeParse({ ...entry, cover: '/covers/a.jpg' }).success).toBe(true);
    expect(musicEntrySchema.safeParse({ ...entry, cover: 'https://x.test/a.jpg' }).success).toBe(
      false,
    );
    expect(musicEntrySchema.safeParse({ ...entry, cover: 'covers/a.jpg' }).success).toBe(false);
  });
});
