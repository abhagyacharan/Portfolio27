import { describe, expect, it } from 'vitest';
import { lex, tokenize } from './tokenize';

describe('tokenize', () => {
  it('splits on any run of whitespace and trims', () => {
    expect(tokenize('  cd   projects \t')).toEqual(['cd', 'projects']);
    expect(tokenize('git log')).toEqual(['git', 'log']);
  });

  it('gives no words for blank input', () => {
    expect(tokenize('')).toEqual([]);
    expect(tokenize('   ')).toEqual([]);
  });

  it('keeps case', () => {
    expect(tokenize('LS Projects')).toEqual(['LS', 'Projects']);
  });

  it('groups quoted words and drops the quotes', () => {
    expect(tokenize('echo "hello   world" \'a b\'')).toEqual(['echo', 'hello   world', 'a b']);
    expect(tokenize('echo ""')).toEqual(['echo', '']);
    expect(tokenize('echo "unclosed words')).toEqual(['echo', 'unclosed words']);
  });
});

describe('lex', () => {
  it('splits operators out, even without spaces', () => {
    expect(lex('cd moves&&ls')).toEqual([
      { text: 'cd', op: false },
      { text: 'moves', op: false },
      { text: '&&', op: true },
      { text: 'ls', op: false },
    ]);
    expect(
      lex('a;b || c | d >> e > f')
        .filter((t) => t.op)
        .map((t) => t.text),
    ).toEqual([';', '||', '|', '>>', '>']);
  });

  it('treats quoted operators as words', () => {
    expect(lex('echo "a && b" \'>\'')).toEqual([
      { text: 'echo', op: false },
      { text: 'a && b', op: false },
      { text: '>', op: false },
    ]);
  });
});
