import { expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: vi.fn() }));

import { isStudioRequest } from './guard';

const on = { STUDIO: '1', NODE_ENV: 'development' };
const own = { host: 'localhost:4321', origin: 'http://localhost:4321' };

it('lets the Studio’s own page in', () => {
  expect(isStudioRequest(own, on)).toBe(true);
  expect(isStudioRequest({ ...own, origin: null }, on)).toBe(true);
});

it('keeps other sites, other computers and the real site out', () => {
  expect(isStudioRequest({ ...own, origin: 'https://example.com' }, on)).toBe(false);
  expect(isStudioRequest({ host: 'example.com', origin: 'http://example.com' }, on)).toBe(false);
  expect(isStudioRequest({ host: '192.168.1.5:4321', origin: null }, on)).toBe(false);
  expect(isStudioRequest(own, { NODE_ENV: 'development' })).toBe(false);
  expect(isStudioRequest(own, { ...on, NODE_ENV: 'production' })).toBe(false);
});
