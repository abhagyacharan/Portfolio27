import 'server-only';
import { format } from 'prettier';

/** The front matter of a file in content/rides/, as it is written there. */
export type Front = {
  kind: 'ride' | 'trip' | 'outing';
  title: string;
  date: string;
  order?: number;
  endDate?: string;
  where?: string;
  from?: string;
  to?: string;
  places: string[];
  distanceKm?: number;
  duration?: number;
  avgSpeedKmh?: number;
  bike?: string;
  placeholder?: boolean;
  cover: { src: string; alt: string };
  photos: { src: string; alt: string }[];
};

const quoted = (text: string) => `'${text.replace(/\s+/g, ' ').trim().replaceAll("'", "''")}'`;
/** A name without quotes when YAML cannot take it for something else. */
const name = (text: string) =>
  /^[A-Za-z][A-Za-z0-9 .()-]*$/.test(text) && !/^(?:true|false|null|yes|no|on|off|y|n)$/i.test(text)
    ? text.trim()
    : quoted(text);

// In MDX these start code. In a story they are only characters.
const escapeStory = (story: string) => story.replace(/(?<!\\)[{}<]/g, '\\$&');
export const unescapeStory = (source: string) => source.replace(/\\([{}<])/g, '$1');

/** The whole file, laid out the way the repo's formatter wants it (the checks refuse anything else). */
export async function rideFile(front: Front, story: string): Promise<string> {
  const line = (key: string, value: string | number | boolean | undefined) =>
    value === undefined ? [] : [`${key}: ${value}`];
  const picture = ({ src, alt }: Front['cover']) => [`src: ${src}`, `alt: ${quoted(alt)}`];
  const lines = [
    '---',
    ...(front.kind === 'ride' ? [] : [`kind: ${front.kind}`]),
    `title: ${quoted(front.title)}`,
    `date: ${front.date}`,
    ...line('order', front.order),
    ...line('endDate', front.endDate),
    ...line('where', front.where && quoted(front.where)),
    ...line('from', front.from && name(front.from)),
    ...line('to', front.to && name(front.to)),
    ...(front.places.length > 0
      ? ['places:', ...front.places.map((place) => `  - ${name(place)}`)]
      : []),
    ...line('distanceKm', front.distanceKm),
    ...line('duration', front.duration),
    ...line('avgSpeedKmh', front.avgSpeedKmh),
    ...line('bike', front.bike && name(front.bike)),
    'cover:',
    ...picture(front.cover).map((text) => `  ${text}`),
    'photos:',
    ...front.photos.flatMap((photo) => {
      const [src, alt] = picture(photo);
      return [`  - ${src}`, `    ${alt}`];
    }),
    ...line('placeholder', front.placeholder || undefined),
    '---',
    '',
    escapeStory(story.replaceAll('\r\n', '\n').trim()),
    '',
  ];
  // As in .prettierrc, without its Tailwind plugin: there are no classes in here.
  return format(lines.join('\n'), { parser: 'mdx', singleQuote: true, printWidth: 100 });
}
