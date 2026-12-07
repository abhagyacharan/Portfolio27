import { describe, expect, it } from 'vitest';
import { isLiveHref } from './links';

describe('isLiveHref', () => {
  it('rejects placeholders', () => {
    expect(isLiveHref('#')).toBe(false);
    expect(isLiveHref(' ')).toBe(false);
    expect(isLiveHref(undefined)).toBe(false);
    expect(isLiveHref(null)).toBe(false);
  });
  it('accepts real links', () => {
    expect(isLiveHref('https://github.com/x')).toBe(true);
    expect(isLiveHref('/resume.pdf')).toBe(true);
    expect(isLiveHref('mailto:a@b.c')).toBe(true);
  });
});
