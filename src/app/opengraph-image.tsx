import { ImageResponse } from 'next/og';
import { OG_SIZE, OgFrame, ogOptions } from '@/components/og/OgFrame';
import { getPages, getSite } from '@/content';

const site = getSite();

export const alt = `${site.name.accent} ${site.name.rest}, ${site.role}`;
export const size = OG_SIZE;
export const contentType = 'image/png';

/** The site's share image: the name in three lines and a few loose parts. */
export default async function OpengraphImage() {
  return new ImageResponse(
    <OgFrame
      lines={[site.name.accent, ...site.name.rest.split(' ')]}
      subtitle={site.role}
      footer={getPages().ui.titleRole}
    />,
    await ogOptions(),
  );
}
