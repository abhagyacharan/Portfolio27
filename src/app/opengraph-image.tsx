import { ImageResponse } from 'next/og';
import { OG_SIZE, ogOptions } from '@/components/og/OgFrame';
import { OgHome, photoData } from '@/components/og/OgHome';
import { getDemos, getSite } from '@/content';

const site = getSite();

export const alt = `${site.name.accent} ${site.name.rest}, ${site.role}`;
export const size = OG_SIZE;
export const contentType = 'image/png';

/** The site's share image: the name in three lines with the loose parts around it. */
export default async function OpengraphImage() {
  const demos = getDemos();
  return new ImageResponse(
    <OgHome
      lines={[site.name.accent, ...site.name.rest.split(' ')]}
      role={site.role}
      demos={demos}
      dish={await photoData(demos.calorease.dishes[0]!.photo)}
    />,
    await ogOptions(),
  );
}
