import { describe, expect, it } from 'vitest';
import { checkDraft, minutesOf, moveTo, placesOf, slugify, type Draft } from './draft';

const trip: Draft = {
  kind: 'trip',
  title: 'Goa 27',
  slug: 'goa-27',
  date: '2027-01-10',
  endDate: '2027-01-12',
  where: 'Goa',
  from: '',
  to: '',
  distanceKm: '',
  hours: '',
  minutes: '',
  bike: '',
  places: 'Panaji\n\n  Calangute ',
  story: 'Two quiet days.',
  photos: [{ file: 'photo-1.jpg', alt: 'The beach', src: '/rides/goa-27/photo-1.jpg' }],
  cover: 'photo-1.jpg',
};
const ride: Draft = {
  ...trip,
  kind: 'ride',
  where: '',
  endDate: '',
  from: 'Hyderabad',
  to: 'Srisailam',
  distanceKm: '232',
  bike: 'Triumph Speed 400',
};

describe('slugify', () => {
  it('makes an address out of a title', () => {
    expect(slugify("Goa '27: Días de playa!")).toBe('goa-27-dias-de-playa');
    expect(slugify('  ')).toBe('');
  });
});

describe('checkDraft', () => {
  it('passes a complete trip and a complete ride', () => {
    expect(checkDraft(trip)).toEqual({});
    expect(checkDraft(ride)).toEqual({});
  });

  it('asks a ride for its route and a trip for its place', () => {
    const missing = { where: '', from: '', to: '', distanceKm: '' };
    expect(Object.keys(checkDraft({ ...ride, ...missing }))).toEqual(['from', 'to', 'distanceKm']);
    expect(Object.keys(checkDraft({ ...trip, ...missing }))).toEqual(['where']);
  });

  it('refuses days that do not exist and a trip that ends before it starts', () => {
    expect(checkDraft({ ...trip, date: '2027-02-30', endDate: '' })).toHaveProperty('date');
    expect(checkDraft({ ...trip, endDate: '2027-01-09' })).toHaveProperty('endDate');
  });

  it('refuses an address that is not one, or is the Studio’s own', () => {
    for (const slug of ['', '../site', 'Goa 27', 'new', 'photos']) {
      expect(checkDraft({ ...trip, slug })).toHaveProperty('slug');
    }
  });

  it('wants a cover among the photos, and words for every photo', () => {
    expect(checkDraft({ ...trip, cover: 'photo-9.jpg' })).toHaveProperty('photos');
    expect(checkDraft({ ...trip, photos: [] })).toHaveProperty('photos');
    const silent = [{ ...trip.photos[0]!, alt: ' ' }];
    expect(checkDraft({ ...trip, photos: silent })).toHaveProperty(['alt:photo-1.jpg']);
  });
});

describe('the smaller helpers', () => {
  it('reads the time and the places', () => {
    expect(minutesOf({ hours: '2', minutes: '50' })).toBe(170);
    expect(minutesOf({ hours: '', minutes: '' })).toBeUndefined();
    expect(placesOf(trip)).toEqual(['Panaji', 'Calangute']);
  });

  it('moves an item either way and leaves the list alone otherwise', () => {
    expect(moveTo(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveTo(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
    expect(moveTo(['a', 'b'], 0, 5)).toEqual(['a', 'b']);
  });
});
