import { describe, expect, it } from 'vitest';
import { COMMANDS } from './commands';
import { commonPrefix, complete } from './complete';
import { terminalFixture } from './fixture';
import { HOME } from './path';

const data = terminalFixture();
const home = HOME;
const tab = (input: string, cwd: readonly string[] = home) => complete(input, data, cwd);

describe('commonPrefix', () => {
  it('finds the shared start', () => {
    expect(commonPrefix(['clear', 'cat', 'cd'])).toBe('c');
    expect(commonPrefix(['moves', 'mockr'])).toBe('mo');
    expect(commonPrefix(['now'])).toBe('now');
    expect(commonPrefix([])).toBe('');
  });
});

describe('command table', () => {
  it('lists every command from the spec', () => {
    expect([...COMMANDS]).toEqual([
      'ls',
      'cd',
      'pwd',
      'cat',
      'open',
      'xdg-open',
      'tree',
      'echo',
      'clear',
      'history',
      'whoami',
      'date',
      'uname',
      'git',
      'play',
      'man',
      'help',
      'exit',
    ]);
  });
});

describe('complete: commands', () => {
  it('fills a single match and adds a space', () => {
    expect(tab('wh')).toEqual({ value: 'whoami ', options: [] });
    expect(tab('tr')).toEqual({ value: 'tree ', options: [] });
    expect(tab('xd')).toEqual({ value: 'xdg-open ', options: [] });
  });

  it('lists several matches and fills what they share', () => {
    expect(tab('c')).toEqual({ value: 'c', options: ['cd', 'cat', 'clear'] });
    expect(tab('h')).toEqual({ value: 'h', options: ['history', 'help'] });
    expect(tab('hi')).toEqual({ value: 'history ', options: [] });
    expect(tab('e')).toEqual({ value: 'e', options: ['echo', 'exit'] });
  });

  it('leaves the input alone with no match or nothing typed', () => {
    expect(tab('zz')).toEqual({ value: 'zz', options: [] });
    expect(tab('')).toEqual({ value: '', options: [] });
  });

  it('matches ignoring case when nothing matches exactly', () => {
    expect(tab('WH')).toEqual({ value: 'whoami ', options: [] });
  });
});

describe('complete: paths', () => {
  it('fills a single file with a space and a folder with a slash', () => {
    expect(tab('cat ab')).toEqual({ value: 'cat about.md ', options: [] });
    expect(tab('cd pr')).toEqual({ value: 'cd projects/', options: [] });
    expect(tab('ls pr')).toEqual({ value: 'ls projects/', options: [] });
  });

  it('lists several matches, folders with a slash, and fills what they share', () => {
    expect(tab('ls m')).toEqual({ value: 'ls m', options: ['moves/', 'music/'] });
    expect(tab('cat mo')).toEqual({ value: 'cat moves/', options: [] });
    expect(tab('ls ')).toEqual({
      value: 'ls ',
      options: [
        'about.md',
        'contact.md',
        'education.md',
        'moves/',
        'music/',
        'now.md',
        'projects/',
        'resume.pdf',
        'work.md',
      ],
    });
  });

  it('completes inside folders and relative to the working directory', () => {
    expect(tab('cat moves/r')).toEqual({ value: 'cat moves/rides/', options: [] });
    expect(tab('cat moves/rides/s')).toEqual({
      value: 'cat moves/rides/srisailam.md ',
      options: [],
    });
    expect(tab('cat m', [...HOME, 'projects'])).toEqual({ value: 'cat mockr.md ', options: [] });
    expect(tab('cat ../no', [...HOME, 'projects'])).toEqual({
      value: 'cat ../now.md ',
      options: [],
    });
    expect(tab('ls ~/mu', [...HOME, 'projects'])).toEqual({ value: 'ls ~/music/', options: [] });
    expect(tab('ls /h')).toEqual({ value: 'ls /home/', options: [] });
  });

  it('cd and tree offer folders only', () => {
    expect(tab('cd ')).toEqual({ value: 'cd ', options: ['moves/', 'music/', 'projects/'] });
    expect(tab('cd a')).toEqual({ value: 'cd a', options: [] });
    expect(tab('tree mo')).toEqual({ value: 'tree moves/', options: [] });
  });

  it('completes the last of several paths', () => {
    expect(tab('cat about.md wo')).toEqual({ value: 'cat about.md work.md ', options: [] });
  });

  it('adds a slash to ~, . and ..', () => {
    expect(tab('cd ~')).toEqual({ value: 'cd ~/', options: [] });
    expect(tab('cd ..')).toEqual({ value: 'cd ../', options: [] });
  });

  it('leaves options, missing folders and other commands alone', () => {
    expect(tab('ls -l')).toEqual({ value: 'ls -l', options: [] });
    expect(tab('cat nope/x')).toEqual({ value: 'cat nope/x', options: [] });
    expect(tab('echo ab')).toEqual({ value: 'echo ab', options: [] });
    expect(tab('cat zz')).toEqual({ value: 'cat zz', options: [] });
  });

  it('matches ignoring case when nothing matches exactly', () => {
    expect(tab('cd PRO')).toEqual({ value: 'cd projects/', options: [] });
  });
});

describe('complete: man, help and git', () => {
  it('completes a command name after man and help', () => {
    expect(tab('man un')).toEqual({ value: 'man uname', options: [] });
    expect(tab('help hi')).toEqual({ value: 'help history', options: [] });
  });

  it('completes log after git', () => {
    expect(tab('git l')).toEqual({ value: 'git log ', options: [] });
    expect(tab('git log x')).toEqual({ value: 'git log x', options: [] });
  });
});
