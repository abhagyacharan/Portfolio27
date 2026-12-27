import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { getPages, getRides, type Outing } from '@/content';
import { outingSize, outingTime } from './outing';
import { Trips } from './Trips';

const labels = getPages().moves.rides;
const rides = getRides();

describe('outingSize', () => {
  const base = rides[0]!;
  it("gives a ride's distance", () => {
    const ride = { ...base, kind: 'ride', distanceKm: 180 } as Outing;
    expect(outingSize(ride, labels)).toBe(`180 ${labels.km}`);
  });

  it("gives a trip's length in days, or its kind when it has no end date", () => {
    const trip = {
      ...base,
      kind: 'trip',
      where: 'Goa',
      date: '2026-01-01',
      endDate: '2026-01-03',
    } as Outing;
    expect(outingSize(trip, labels)).toBe(`3 ${labels.daysUnit}`);
    const dayOut = { ...trip, endDate: undefined } as Outing;
    expect(outingSize(dayOut, labels)).toBe(labels.kinds.trip);
  });
});

describe('outingTime', () => {
  const base = rides[0]!;
  it('gives the riding time of a ride that has one, and nothing otherwise', () => {
    const ride = { ...base, kind: 'ride', distanceKm: 180, duration: 170 } as Outing;
    expect(outingTime(ride, labels)).toBe(`2 ${labels.hr} 50 ${labels.min}`);
    expect(outingTime({ ...ride, duration: undefined } as Outing, labels)).toBeNull();
    expect(outingTime({ ...base, kind: 'trip', where: 'Goa' } as Outing, labels)).toBeNull();
  });
});

describe('Trips', () => {
  const html = renderToStaticMarkup(createElement(Trips, { outings: rides, labels }));

  it('links every photograph to its page under /life, in order', () => {
    const links = [...html.matchAll(/href="(\/life\/[^"]+)"/g)].map((match) => match[1]);
    expect(links).toEqual(rides.map((ride) => `/life/${ride.slug}`));
  });

  it('describes every photograph', () => {
    expect(html).not.toContain('alt=""');
  });
});
