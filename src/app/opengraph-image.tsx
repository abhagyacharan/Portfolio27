import { ImageResponse } from 'next/og';
import { OG_SIZE, ogOptions } from '@/components/og/OgFrame';
import { OgHome, photoData } from '@/components/og/OgHome';
import { getDemos, getSite } from '@/content';

const site = getSite();

export const alt = `${site.name.accent} ${site.name.rest}, ${site.role}`;
export const size = OG_SIZE;
export const contentType = 'image/png';

/**
 * The site's share image: the name in the middle with loose parts on both sides (OgHome).
 *
 * Its address ends in a hash of this file, not of OgHome, and chat apps keep a picture by its address. So
 * change the date here when the picture changes. Drawn: 2026-12-28.
 */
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
