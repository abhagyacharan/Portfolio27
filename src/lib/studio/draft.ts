/** What the Studio's form holds, before it becomes a file in content/rides/. Fields are what was typed. */

export type Kind = 'ride' | 'trip' | 'outing';

export type DraftPhoto = {
  /** Its file name in public/rides/<slug>/, now or once it is saved. */
  file: string;
  alt: string;
  /** Where the Studio shows it from: public/, or the waiting room for photos not saved yet. */
  src: string;
};

export type Draft = {
  kind: Kind;
  title: string;
  slug: string;
  date: string;
  endDate: string;
  where: string;
  from: string;
  to: string;
  distanceKm: string;
  hours: string;
  minutes: string;
  bike: string;
  /** One to a line. */
  places: string;
  story: string;
  photos: DraftPhoto[];
  /** The file name of the cover, one of `photos`. */
  cover: string;
};

export type Problems = Record<string, string>;

/** Addresses under /studio that are not entries. */
const TAKEN = ['new', 'photos'];

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const PHOTO_FILE = /^[A-Za-z0-9][A-Za-z0-9_-]*\.(?:jpe?g|png|webp)$/;

/** "Goa '27: Días de playa" becomes "goa-27-dias-de-playa". */
export function slugify(title: string): string {
  return title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** The key of a photo's own problem in `Problems`. */
export const altKey = (file: string) => `alt:${file}`;

function isDay(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(value);
}

const wholeNumber = (value: string) => (value.trim() === '' ? 0 : Number(value));

/** Riding time in minutes, or undefined when it was left empty. */
export function minutesOf(draft: Pick<Draft, 'hours' | 'minutes'>): number | undefined {
  const total = wholeNumber(draft.hours) * 60 + wholeNumber(draft.minutes);
  return total > 0 ? total : undefined;
}

export function placesOf(draft: Pick<Draft, 'places'>): string[] {
  return draft.places
    .split('\n')
    .map((place) => place.trim())
    .filter(Boolean);
}

/** What still has to be filled in or put right, by field. Empty when the draft can be saved. */
export function checkDraft(draft: Draft): Problems {
  const problems: Problems = {};
  const need = (field: keyof Draft, message: string) => {
    if (String(draft[field]).trim() === '') problems[field] = message;
  };

  need('title', 'Give it a title.');
  if (!SLUG.test(draft.slug)) {
    problems.slug = 'Use small letters, numbers and dashes, like goa-27.';
  } else if (TAKEN.includes(draft.slug)) {
    problems.slug = 'The Studio uses this address itself. Pick another.';
  }
  if (!isDay(draft.date)) problems.date = 'Pick the day.';

  if (draft.kind === 'ride') {
    need('from', 'Where did you set off?');
    need('to', 'Where did you ride to?');
    need('bike', 'Which bike?');
    if (!(Number(draft.distanceKm) > 0)) problems.distanceKm = 'How many km? Numbers only.';
    const parts = [draft.hours, draft.minutes].map(wholeNumber);
    if (parts.some((part) => !Number.isInteger(part) || part < 0)) {
      problems.hours = 'Use whole numbers, or leave both empty.';
    }
  } else {
    need('where', 'Where was it?');
    if (draft.endDate !== '') {
      if (!isDay(draft.endDate)) problems.endDate = 'Pick the last day, or leave it empty.';
      else if (draft.endDate < draft.date) problems.endDate = 'The last day is before the first.';
    }
  }

  need('story', 'Write a line or two about it.');
  if (draft.photos.length === 0) problems.photos = 'Add at least one photo.';
  else if (!draft.photos.some(({ file }) => file === draft.cover)) {
    problems.photos = 'Choose which photo is the cover.';
  }
  for (const { file, alt } of draft.photos) {
    if (alt.trim() === '') problems[altKey(file)] = 'Say what is in this photo.';
  }
  return problems;
}

/** `list` with the item `from` taken out and put back where `to` is. */
export function moveTo<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
}
