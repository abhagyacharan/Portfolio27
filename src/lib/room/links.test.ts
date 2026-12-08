import { describe, expect, it } from 'vitest';
import { parseFocus } from './ids';
import { roomFocusHref, roomIdForHref } from './links';

const objects = {
  shelf: { href: '/about' },
  records: { href: '/music' },
  bike: { href: '/moves' },
  desk: { href: '/projects' },
  corkboard: { href: '/now' },
};

describe('roomIdForHref', () => {
  it('maps each page to its object', () => {
    expect(roomIdForHref('/moves', objects)).toBe('bike');
    expect(roomIdForHref('/music', objects)).toBe('records');
    expect(roomIdForHref('/now', objects)).toBe('corkboard');
    expect(roomIdForHref('/about', objects)).toBe('shelf');
    expect(roomIdForHref('/projects', objects)).toBe('desk');
  });

  it('gives null for other links', () => {
    expect(roomIdForHref('/room', objects)).toBeNull();
    expect(roomIdForHref('https://example.com', objects)).toBeNull();
  });
});

describe('roomFocusHref', () => {
  it('builds a link parseFocus reads back', () => {
    expect(roomFocusHref('bike')).toBe('/room?focus=bike');
    expect(parseFocus(new URLSearchParams('?focus=bike').get('focus'))).toBe('bike');
  });
});
