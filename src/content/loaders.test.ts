import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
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
  loadAbout,
  loadMusic,
  loadNow,
  loadPages,
  loadProjects,
  loadSite,
} from './loaders';

const root = defaultRoot();

describe('real content', () => {
  it('loads site.json', () => {
    const site = loadSite(root);
    expect(site.name.accent).toBe('Aela');
    expect(site.email).toBeUndefined();
    expect(site.work[0]?.org).toBe('Accenture');
    expect(site.education).toHaveLength(1);
  });

  it('loads now.mdx with an ISO date string', () => {
    const now = loadNow(root);
    expect(now.updated).toBe('2026-12-07');
    expect(now.source).toContain('Building');
  });

  it('loads about.mdx', () => {
    const about = loadAbout(root);
    expect(about.title).toBe('About');
    expect(about.source).toContain('## Outside work');
  });

  it('loads six music entries', () => {
    const music = loadMusic(root);
    expect(music).toHaveLength(6);
    expect(music[0]).toMatchObject({ title: 'Album 1', kind: 'album' });
  });

  it('sorts projects by order and derives slugs from file names', () => {
    const projects = loadProjects(root);
    expect(projects.map((p) => p.slug)).toEqual([
      'mockr',
      'calorease',
      'this-portfolio',
      'next-project',
    ]);
    expect(projects.map((p) => p.order)).toEqual([1, 2, 3, 4]);
    expect(projects[3]?.placeholder).toBe(true);
    expect(projects[0]?.placeholder).toBe(false);
    expect(projects[2]?.featured).toBe(false);
  });

  it('loads pages.json with accent titles and defaults', () => {
    const pages = loadPages(root);
    expect(pages.projects.title).toEqual({ before: "Things I've ", accent: 'built', after: '' });
    expect(pages.about.title.after).toBe('.');
    expect(pages.home.offTheClock.map((item) => item.href)).toEqual([
      '/moves',
      '/music',
      '/now',
      '/about',
    ]);
    expect(pages.moves.empty.heading).toBe('Live from Strava soon');
    expect(pages.room.imageAlt.length).toBeGreaterThan(0);
  });

  it('has room copy for every object in the room', async () => {
    const { ROOM_OBJECT_IDS } = await import('@/lib/room/ids');
    const { roomUi } = loadPages(root);
    expect(Object.keys(roomUi.objects).sort()).toEqual([...ROOM_OBJECT_IDS].sort());
    expect(roomUi.objects.desk).toMatchObject({ label: 'Projects', href: '/projects' });
    expect(roomUi.objects.bike.thing).toBe('the bike');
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

  it('exported loaders read the default root', () => {
    expect(getProjects()).toHaveLength(4);
    expect(getFeaturedProjects()).toHaveLength(3);
    expect(getProject('mockr')?.title).toBe('Mockr');
    expect(getProject('nope')).toBeNull();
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
    const broken = { ...valid, music: { ...valid.music, title: { before: 'On ' } } };
    writeFileSync(path.join(tmp, 'pages.json'), JSON.stringify(broken));
    expect(() => loadPages(tmp)).toThrow(/pages\.json.*music\.title\.accent/);
  });

  it('rejects a malformed date', () => {
    writeFileSync(path.join(tmp, 'now.mdx'), '---\nupdated: "soon"\nstatus: x\n---\n\nBody\n');
    expect(() => loadNow(tmp)).toThrow(/now\.mdx.*updated/);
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
