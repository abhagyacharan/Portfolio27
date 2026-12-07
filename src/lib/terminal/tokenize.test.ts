import { describe, expect, it } from 'vitest';
import { normaliseName, tokenize } from './tokenize';

describe('tokenize', () => {
  it('splits on any run of whitespace and trims', () => {
    expect(tokenize('  open   projects \t')).toEqual(['open', 'projects']);
    expect(tokenize('git log')).toEqual(['git', 'log']);
  });

  it('gives no words for blank input', () => {
    expect(tokenize('')).toEqual([]);
    expect(tokenize('   ')).toEqual([]);
  });

  it('keeps case (commands lower-case it themselves)', () => {
    expect(tokenize('LS Projects')).toEqual(['LS', 'Projects']);
  });
});

describe('normaliseName', () => {
  it('lower-cases and drops trailing slashes', () => {
    expect(normaliseName('Projects/')).toBe('projects');
    expect(normaliseName('now//')).toBe('now');
    expect(normaliseName('mockr')).toBe('mockr');
  });
});
