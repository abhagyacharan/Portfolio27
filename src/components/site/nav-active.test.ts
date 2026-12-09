import { describe, expect, it } from 'vitest';
import { isActive } from './nav-active';

const work = { href: '/', also: ['/room', '/projects'] };
const life = { href: '/life' };

describe('isActive', () => {
  it('marks Work on home, the room and projects', () => {
    for (const p of ['/', '/room', '/projects/ledge']) expect(isActive(p, work)).toBe(true);
  });
  it('marks Life on /life and below', () => {
    expect(isActive('/life', life)).toBe(true);
    expect(isActive('/life/goa', life)).toBe(true);
    expect(isActive('/lifeboat', life)).toBe(false);
  });
  it('marks nothing on /now or an unknown page', () => {
    for (const p of ['/now', '/nope']) {
      expect(isActive(p, work)).toBe(false);
      expect(isActive(p, life)).toBe(false);
    }
  });
});
