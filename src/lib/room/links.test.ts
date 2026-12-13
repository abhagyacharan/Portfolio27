import { describe, expect, it } from 'vitest';
import { roomIdForHref } from './links';

const objects = {
  shelf: { href: '/' },
  records: { href: '/life#music' },
  bike: { href: '/life#rides' },
  desk: { href: '/#projects' },
  corkboard: { href: '/#work-currently' },
};

describe('roomIdForHref', () => {
  it('maps each page to its object', () => {
    expect(roomIdForHref('/life#rides', objects)).toBe('bike');
    expect(roomIdForHref('/life#music', objects)).toBe('records');
    expect(roomIdForHref('/#work-currently', objects)).toBe('corkboard');
    expect(roomIdForHref('/', objects)).toBe('shelf');
    expect(roomIdForHref('/#projects', objects)).toBe('desk');
  });

  it('gives null for other links', () => {
    expect(roomIdForHref('/room', objects)).toBeNull();
    expect(roomIdForHref('https://example.com', objects)).toBeNull();
  });
});
