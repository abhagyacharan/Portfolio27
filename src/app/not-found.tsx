import type { Metadata } from 'next';
import { NotFoundContent } from '@/components/site/NotFoundContent';
import { SubpageShell } from '@/components/site/SubpageShell';
import { getPages, getResumeHref, getSite } from '@/content';

export function generateMetadata(): Metadata {
  const page = getPages().notFound;
  return { title: page.name, description: page.intro };
}

export default function NotFound() {
  const pages = getPages();
  return (
    <SubpageShell site={getSite()} pages={pages} resumeHref={getResumeHref()} showActive={false}>
      <NotFoundContent page={pages.notFound} />
    </SubpageShell>
  );
}
