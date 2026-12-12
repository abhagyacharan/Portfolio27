import { describe, expect, it } from 'vitest';
import { buildFs, collectLinks, formatDuration } from './files';
import { fixtureContent } from './fixture';
import { HOME, lookup } from './path';
import type { FsDir, FsFile, FsNode } from './types';

const fs = buildFs(fixtureContent());

function node(path: string): FsNode {
  const found = lookup(fs, [...HOME, ...path.split('/').filter(Boolean)]);
  if (!found.ok) throw new Error(`missing ${path}`);
  return found.node;
}
const file = (path: string) => node(path) as FsFile;
const texts = (path: string) => file(path).lines.map((line) => line.text);
const names = (dir: FsNode) => (dir as FsDir).children.map((child) => child.name);

describe('buildFs: the tree', () => {
  it('puts the home folder at /home/guest', () => {
    expect(fs.name).toBe('');
    expect(names(fs)).toEqual(['home']);
    expect(names(node(''))).toEqual([
      'about.md',
      'work.md',
      'education.md',
      'contact.md',
      'resume.pdf',
      'projects',
      'moves',
      'music',
      'now.md',
    ]);
  });

  it('has one file per project and ride, and the live files when there is data', () => {
    expect(names(node('projects'))).toEqual(['mockr.md', 'calorease.md']);
    expect(names(node('moves'))).toEqual(['rides', 'strava.txt']);
    expect(names(node('moves/rides'))).toEqual(['srisailam.md']);
    expect(names(node('music'))).toEqual(['on-repeat.md', 'now-playing.txt']);
  });

  it('leaves out the resume, strava.txt and now-playing.txt without them', () => {
    const bare = buildFs(fixtureContent({ resume: null, strava: null, nowPlaying: null }));
    const home = lookup(bare, [...HOME]);
    expect(home.ok && names(home.node)).not.toContain('resume.pdf');
    const moves = lookup(bare, [...HOME, 'moves']);
    expect(moves.ok && names(moves.node)).toEqual(['rides']);
    const music = lookup(bare, [...HOME, 'music']);
    expect(music.ok && names(music.node)).toEqual(['on-repeat.md']);
  });

  it('opens each part in its room panel or page', () => {
    expect(node('').open).toEqual({ room: 'shelf', href: '/' });
    expect(node('projects').open).toEqual({ room: 'desk', href: '/#projects' });
    expect(node('projects/mockr.md').open).toEqual({ room: null, href: '/projects/mockr' });
    expect(node('moves').open).toEqual({ room: 'bike', href: '/life#rides' });
    expect(node('moves/rides/srisailam.md').open).toEqual({
      room: null,
      href: '/life/srisailam',
    });
    expect(node('music/on-repeat.md').open).toEqual({ room: 'records', href: '/life#music' });
    expect(node('now.md').open).toEqual({ room: 'corkboard', href: '/#work-currently' });
    expect(node('contact.md').open).toEqual({ room: 'shelf', href: '/' });
    expect(node('resume.pdf')).toMatchObject({
      binary: true,
      open: { room: null, href: '/resume.pdf', newTab: true },
    });
    expect(lookup(fs, ['home']).ok && (lookup(fs, ['home']) as { node: FsNode }).node.open).toBe(
      undefined,
    );
  });
});

describe('buildFs: file contents', () => {
  it('about.md: name, role, place, summary and the story as plain text', () => {
    expect(texts('about.md')).toEqual([
      '# Ada Lovelace',
      'Engineer.',
      'London',
      '',
      'I build engines.',
      '',
      'First paragraph still first.',
      '',
      '## Outside work',
      '',
      '- Riding',
      '- Music',
    ]);
  });

  it('work.md and education.md', () => {
    expect(texts('work.md')).toEqual([
      '# Work',
      '',
      'Analyst, Engine Co',
      '2024-01 – now',
      'Wrote programs.',
    ]);
    expect(texts('education.md')).toEqual([
      '# Education',
      '',
      'BSc Maths, Home School, London',
      '2020 – 2024',
    ]);
  });

  it('contact.md: the real links, each a link', () => {
    expect(file('contact.md').lines).toEqual([
      { text: '# Contact' },
      { text: '' },
      { text: 'email   ada@example.com', href: 'mailto:ada@example.com' },
      { text: 'github  github.com/ada', href: 'https://github.com/ada' },
    ]);
  });

  it('a project: title, line, year and stack, links, body', () => {
    expect(file('projects/mockr.md').lines).toEqual([
      { text: '# Mockr' },
      { text: 'Mock interviews.' },
      { text: '2025 · React, FastAPI' },
      { text: '' },
      { text: 'live site  mockr.example.com', href: 'https://mockr.example.com' },
      { text: '' },
      { text: '## The problem' },
      { text: '' },
      { text: 'Practice is generic.' },
    ]);
    expect(texts('projects/calorease.md')).toEqual([
      '# CalorEase',
      'Food photos to nutrition.',
      '2024',
    ]);
  });

  it('a ride: title, facts and story', () => {
    expect(texts('moves/rides/srisailam.md')).toEqual([
      '# Hyderabad to Srisailam',
      '',
      '2026-10-04 · Hyderabad to Srisailam via Achampet, Mannanur',
      '232 km · 5h 30m · 42.2 km/h',
      'bike: Speed 400',
      '',
      'The long one.',
    ]);
  });

  it('a ride without places leaves out the places line', () => {
    const content = fixtureContent();
    const tree = buildFs({
      ...content,
      copy: { ...content.copy, ride: ['{from} to {to}', 'via {places}'] },
      rides: content.rides.map((ride) => ({ ...ride, places: [] })),
    });
    const ride = lookup(tree, [...HOME, 'moves', 'rides', 'srisailam.md']);
    expect(ride.ok && (ride.node as FsFile).lines.map((l) => l.text)).toEqual([
      '# Hyderabad to Srisailam',
      '',
      'Hyderabad to Srisailam',
      '',
      'The long one.',
    ]);
  });

  it('a ride without a riding time leaves out the time and speed line', () => {
    const content = fixtureContent();
    const tree = buildFs({
      ...content,
      copy: { ...content.copy, ride: ['{from} to {to}', '{distance} km · {duration} · {speed}'] },
      rides: content.rides.map((ride) => ({
        ...ride,
        duration: undefined,
        avgSpeedKmh: undefined,
      })),
    });
    const ride = lookup(tree, [...HOME, 'moves', 'rides', 'srisailam.md']);
    expect(ride.ok && (ride.node as FsFile).lines.map((l) => l.text)).toEqual([
      '# Hyderabad to Srisailam',
      '',
      'Hyderabad to Srisailam',
      '',
      'The long one.',
    ]);
  });

  it('music and now', () => {
    expect(file('music/on-repeat.md').lines).toEqual([
      { text: '# On repeat' },
      { text: '' },
      { text: '- Album 1 by Artist', href: 'https://music.example.com/1' },
      { text: '- Album 2 by Artist' },
    ]);
    expect(texts('music/now-playing.txt')).toEqual(['now playing: Song by Band']);
    expect(texts('moves/strava.txt')).toEqual(['run  15.2 km this year', 'Powered by Strava']);
    expect(texts('now.md')).toEqual([
      '# Now',
      'updated 2026-12-07',
      'Building a room',
      '',
      '- Building: a room',
    ]);
  });

  it('a past track reads as last played', () => {
    const tree = buildFs(
      fixtureContent({
        nowPlaying: { title: 'Song', artist: 'Band', playing: false, when: '2h ago' },
      }),
    );
    const found = lookup(tree, [...HOME, 'music', 'now-playing.txt']);
    expect(found.ok && (found.node as FsFile).lines).toEqual([
      { text: 'last played: Song by Band, 2h ago' },
    ]);
  });
});

describe('collectLinks', () => {
  it('lists every outside link the files print, once', () => {
    expect(collectLinks(fs).sort()).toEqual(
      [
        'https://github.com/ada',
        'https://mockr.example.com',
        'https://music.example.com/1',
        'mailto:ada@example.com',
      ].sort(),
    );
  });
});

describe('formatDuration', () => {
  it('reads minutes as hours and minutes', () => {
    expect(formatDuration(45)).toBe('45m');
    expect(formatDuration(60)).toBe('1h');
    expect(formatDuration(330)).toBe('5h 30m');
  });
});
