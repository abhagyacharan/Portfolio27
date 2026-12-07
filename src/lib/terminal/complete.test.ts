import { describe, expect, it } from 'vitest';
import { argumentsFor, COMMAND_NAMES, openTargets, takesArgument } from './commands';
import { commonPrefix, complete } from './complete';
import { terminalFixture } from './fixture';

const data = terminalFixture();

describe('commonPrefix', () => {
  it('finds the shared start', () => {
    expect(commonPrefix(['clear', 'contact', 'cat'])).toBe('c');
    expect(commonPrefix(['moves', 'mockr'])).toBe('mo');
    expect(commonPrefix(['now'])).toBe('now');
    expect(commonPrefix([])).toBe('');
  });
});

describe('command table', () => {
  it('lists every command from the spec, without photos', () => {
    expect([...COMMAND_NAMES]).toEqual([
      'help',
      'ls',
      'open',
      'cat',
      'now',
      'whoami',
      'git log',
      'play',
      'stats',
      'contact',
      'clear',
      'exit',
    ]);
  });

  it('knows which commands take an argument and what it can be', () => {
    expect(COMMAND_NAMES.filter(takesArgument)).toEqual(['ls', 'open', 'cat']);
    expect(argumentsFor('ls', data)).toEqual(['projects']);
    expect(argumentsFor('cat', data)).toEqual(['now']);
    expect(argumentsFor('git', data)).toEqual(['log']);
    expect(argumentsFor('help', data)).toEqual([]);
  });

  it('offers sections first, then project slugs, once each', () => {
    expect(openTargets(data)).toEqual([
      'projects',
      'moves',
      'music',
      'now',
      'about',
      'mockr',
      'calorease',
    ]);
    const clash = terminalFixture({ projects: [{ slug: 'music', oneLiner: 'x' }] });
    expect(openTargets(clash).filter((name) => name === 'music')).toHaveLength(1);
  });
});

describe('complete: commands', () => {
  it('completes a unique command', () => {
    expect(complete('wh', data)).toEqual({ value: 'whoami', options: [] });
    expect(complete('he', data)).toEqual({ value: 'help', options: [] });
    expect(complete('ex', data)).toEqual({ value: 'exit', options: [] });
  });

  it('adds a space after commands that take an argument', () => {
    expect(complete('op', data)).toEqual({ value: 'open ', options: [] });
    expect(complete('ls', data)).toEqual({ value: 'ls ', options: [] });
    expect(complete('ca', data)).toEqual({ value: 'cat ', options: [] });
  });

  it('completes both words of git log', () => {
    expect(complete('g', data)).toEqual({ value: 'git log', options: [] });
    expect(complete('git', data)).toEqual({ value: 'git log', options: [] });
  });

  it('lists several matches and completes as far as they agree', () => {
    expect(complete('c', data)).toEqual({ value: 'c', options: ['cat', 'contact', 'clear'] });
    expect(complete('s', data)).toEqual({ value: 'stats', options: [] });
    expect(complete('pl', data)).toEqual({ value: 'play', options: [] });
  });

  it('is case-insensitive', () => {
    expect(complete('WH', data)).toEqual({ value: 'whoami', options: [] });
  });

  it('leaves the input alone without a match', () => {
    expect(complete('xyz', data)).toEqual({ value: 'xyz', options: [] });
  });

  it('lists every command for empty input', () => {
    expect(complete('', data)).toEqual({ value: '', options: [...COMMAND_NAMES] });
  });
});

describe('complete: arguments', () => {
  it('completes sections and project slugs after open', () => {
    expect(complete('open pr', data)).toEqual({ value: 'open projects', options: [] });
    expect(complete('open cal', data)).toEqual({ value: 'open calorease', options: [] });
    expect(complete('open ab', data)).toEqual({ value: 'open about', options: [] });
  });

  it('lists several argument matches, sections before slugs', () => {
    expect(complete('open m', data)).toEqual({
      value: 'open m',
      options: ['moves', 'music', 'mockr'],
    });
    expect(complete('open c', data)).toEqual({ value: 'open calorease', options: [] });
    expect(complete('open mo', data)).toEqual({ value: 'open mo', options: ['moves', 'mockr'] });
  });

  it('lists every target after "open "', () => {
    expect(complete('open ', data)).toEqual({ value: 'open ', options: openTargets(data) });
  });

  it('completes the fixed arguments of ls, cat and git', () => {
    expect(complete('ls p', data)).toEqual({ value: 'ls projects', options: [] });
    expect(complete('ls ', data)).toEqual({ value: 'ls projects', options: [] });
    expect(complete('cat n', data)).toEqual({ value: 'cat now', options: [] });
    expect(complete('git l', data)).toEqual({ value: 'git log', options: [] });
    expect(complete('Open PR', data)).toEqual({ value: 'open projects', options: [] });
  });

  it('leaves the input alone when nothing fits', () => {
    expect(complete('open zzz', data)).toEqual({ value: 'open zzz', options: [] });
    expect(complete('help me', data)).toEqual({ value: 'help me', options: [] });
    expect(complete('open projects ', data)).toEqual({ value: 'open projects ', options: [] });
    expect(complete('open projects x', data)).toEqual({ value: 'open projects x', options: [] });
  });
});
