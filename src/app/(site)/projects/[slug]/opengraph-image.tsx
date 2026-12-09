import { ImageResponse } from 'next/og';
import { OG_SIZE, OgFrame, roomImage } from '@/components/og/OgFrame';
import { getProject, getProjects, getSite } from '@/content';

type Props = { params: Promise<{ slug: string }> };

export const size = OG_SIZE;
export const contentType = 'image/png';
const site = getSite();

// Like the page: unknown slugs 404 instead of a generic image.
export const dynamicParams = false;

export const alt = `A project by ${site.name.accent} ${site.name.rest}`;

export function generateStaticParams() {
  return getProjects()
    .filter((project) => !project.placeholder)
    .map((project) => ({ slug: project.slug }));
}

/** A project's share image: the same frame with the project's title and one-liner. */
export default async function ProjectOpengraphImage({ params }: Props) {
  const project = getProject((await params).slug);
  return new ImageResponse(
    <OgFrame
      title={project?.title ?? site.name.accent}
      subtitle={project?.oneLiner ?? site.role}
      footer={`${site.name.accent} ${site.name.rest}`}
      room={await roomImage()}
    />,
    OG_SIZE,
  );
}
