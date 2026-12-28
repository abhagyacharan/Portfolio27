import { describe, expect, it } from 'vitest';
import { parseSiteUrl } from './site-url';

describe('parseSiteUrl', () => {
  it('falls back to localhost when unset or blank', () => {
    expect(parseSiteUrl(undefined)).toBe('http://localhost:3000');
    expect(parseSiteUrl('  ')).toBe('http://localhost:3000');
  });
  it('falls back to the given address when there is one', () => {
    expect(parseSiteUrl(undefined, 'https://example.com')).toBe('https://example.com');
    expect(parseSiteUrl('https://staging.example.com', 'https://example.com')).toBe(
      'https://staging.example.com',
    );
  });
  it('returns the origin without a trailing slash or path', () => {
    expect(parseSiteUrl('https://example.com/')).toBe('https://example.com');
    expect(parseSiteUrl('https://example.com/some/path')).toBe('https://example.com');
  });
  it('names the variable when the value is not a URL', () => {
    expect(() => parseSiteUrl('example.com')).toThrow(/SITE_URL is not a valid URL/);
  });
});
