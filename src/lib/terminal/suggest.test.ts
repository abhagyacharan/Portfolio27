import { describe, expect, it } from 'vitest';
import { COMMAND_NAMES } from './commands';
import { editDistance, suggest } from './suggest';

describe('editDistance', () => {
  it('counts inserts, deletes and substitutions', () => {
    expect(editDistance('', '')).toBe(0);
    expect(editDistance('ls', 'ls')).toBe(0);
    expect(editDistance('', 'abc')).toBe(3);
    expect(editDistance('abc', '')).toBe(3);
    expect(editDistance('play', 'pay')).toBe(1);
    expect(editDistance('stats', 'stat')).toBe(1);
    expect(editDistance('kitten', 'sitting')).toBe(3);
  });

  it('counts an adjacent swap as one edit', () => {
    expect(editDistance('sl', 'ls')).toBe(1);
    expect(editDistance('hlep', 'help')).toBe(1);
    expect(editDistance('exti', 'exit')).toBe(1);
  });
});

describe('suggest', () => {
  it('suggests the closest command within two edits', () => {
    expect(suggest('hlep', COMMAND_NAMES)).toBe('help');
    expect(suggest('sl', COMMAND_NAMES)).toBe('ls');
    expect(suggest('whomai', COMMAND_NAMES)).toBe('whoami');
    expect(suggest('contcat', COMMAND_NAMES)).toBe('contact');
    expect(suggest('clr', COMMAND_NAMES)).toBe('clear');
    expect(suggest('opne', COMMAND_NAMES)).toBe('open');
  });

  it('prefers a command that starts with the input', () => {
    expect(suggest('cle', COMMAND_NAMES)).toBe('clear');
    expect(suggest('wh', COMMAND_NAMES)).toBe('whoami');
    expect(suggest('l', COMMAND_NAMES)).toBe('ls');
  });

  it('is case-insensitive', () => {
    expect(suggest('HELP', COMMAND_NAMES)).toBe('help');
    expect(suggest('Hlep', COMMAND_NAMES)).toBe('help');
  });

  it('suggests nothing beyond two edits', () => {
    expect(suggest('banana', COMMAND_NAMES)).toBeNull();
    expect(suggest('xyzzy', COMMAND_NAMES)).toBeNull();
  });

  it('suggests nothing when the guess would replace the whole input', () => {
    expect(suggest('x', COMMAND_NAMES)).toBeNull();
    expect(suggest('zz', COMMAND_NAMES)).toBeNull();
  });

  it('suggests nothing for blank input or no candidates', () => {
    expect(suggest('', COMMAND_NAMES)).toBeNull();
    expect(suggest('  ', COMMAND_NAMES)).toBeNull();
    expect(suggest('help', [])).toBeNull();
  });

  it('breaks ties by abbreviation, then first letter, then candidate order', () => {
    expect(suggest('clr', ['ls', 'cat', 'clear'])).toBe('clear');
    expect(suggest('abc', ['xbc', 'axc'])).toBe('axc');
    expect(suggest('abc', ['abx', 'axc'])).toBe('abx');
    expect(suggest('abc', ['xbc', 'ybc'])).toBe('xbc');
  });
});
