import type { Metadata } from 'next';
import Link from 'next/link';
import { Accented } from '@/components/Accented';
import { Door } from '@/components/Door';
import { SiteShell } from '@/components/shell/SiteShell';
import { getPages, getResumeHref, getSite } from '@/content';

export function generateMetadata(): Metadata {
  const page = getPages().notFound;
  return { title: page.name, description: page.intro };
}

/** Nothing lives here: a door that will not open, however often you try it. */
export default function NotFound() {
  const pages = getPages();
  const page = pages.notFound;
  return (
    <SiteShell site={getSite()} pages={pages} resumeHref={getResumeHref()} showActive={false}>
      <section className="flex min-h-svh flex-col justify-between gap-12 wrap pt-[calc(var(--header)+40px)] desk:flex-row desk:items-end">
        <div className="desk:pb-[14svh]">
          <h1 className="max-w-[6em] type-huge">
            <Accented title={page.title} />
          </h1>
          <p className="mt-7 max-w-[24em] type-lede">{page.intro}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            <Link href="/" className="button">
              {page.homeLabel}
            </Link>
            <Link href="/#projects" className="button button-quiet">
              {page.projectsLabel}
            </Link>
          </div>
        </div>
        <div className="h-[46svh] shrink-0 self-center desk:h-[74svh] desk:self-end desk:pr-[6vw]">
          <Door />
        </div>
      </section>
    </SiteShell>
  );
}
