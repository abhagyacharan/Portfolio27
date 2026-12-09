import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { getPages, getRides, type Outing } from '@/content';
import { outingFacts } from './outing';
import { RideList, outingSize } from './RideList';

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

describe('outingFacts', () => {
  const base = rides[0]!;
  it("lists a ride's riding time when it has one, and leaves it out otherwise", () => {
    const ride = { ...base, kind: 'ride', distanceKm: 180, duration: 300 } as Outing;
    expect(outingFacts(ride, labels)).toHaveLength(4);
    const untimed = { ...ride, duration: undefined } as Outing;
    expect(outingFacts(untimed, labels)).toEqual(outingFacts(ride, labels).slice(0, 3));
  });
});

describe('RideList', () => {
  const html = renderToStaticMarkup(createElement(RideList, { rides, labels }));

  it('links every row to its page under /life', () => {
    for (const ride of rides) expect(html).toContain(`href="/life/${ride.slug}"`);
    expect(html).not.toContain('/moves/');
  });

  it('marks each row for the hover preview, in order', () => {
    rides.forEach((_, index) => expect(html).toContain(`data-preview-row="${index}"`));
  });

  it('labels sample entries', () => {
    if (rides.some((ride) => ride.placeholder)) expect(html).toContain(labels.placeholderLabel);
  });
});
