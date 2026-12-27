import { describe, expect, it } from 'vitest';
import { isActive } from './nav-active';

const work = { href: '/', also: ['/projects'] };
const life = { href: '/life' };

describe('isActive', () => {
  it('marks Work on home and projects', () => {
    for (const p of ['/', '/projects/ledge']) expect(isActive(p, work)).toBe(true);
  });
  it('marks Life on /life and below', () => {
    expect(isActive('/life', life)).toBe(true);
    expect(isActive('/life/goa', life)).toBe(true);
    expect(isActive('/lifeboat', life)).toBe(false);
  });
  it('marks nothing on an unknown page', () => {
    for (const p of ['/nope']) {
      expect(isActive(p, work)).toBe(false);
      expect(isActive(p, life)).toBe(false);
    }
  });
});
