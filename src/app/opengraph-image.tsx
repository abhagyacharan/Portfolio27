import { ImageResponse } from 'next/og';
import { OG_SIZE, OgFrame, roomImage } from '@/components/og/OgFrame';
import { getPages, getSite } from '@/content';

const site = getSite();

export const alt = `${site.name.accent} ${site.name.rest}. ${getPages().room.imageAlt}`;
export const size = OG_SIZE;
export const contentType = 'image/png';

/** The site's share image: name and role on the blue field beside the room. */
export default async function OpengraphImage() {
  return new ImageResponse(
    <OgFrame
      title={site.name.accent}
      subtitle={`${site.name.accent} ${site.name.rest}. ${site.role}`}
      footer={site.location}
      room={await roomImage()}
    />,
    OG_SIZE,
  );
}
