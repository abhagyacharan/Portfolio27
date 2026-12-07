import type { Metadata } from 'next';
import { AboutPath } from '@/components/site/AboutPath';
import { PageContainer } from '@/components/site/PageContainer';
import { PageHeader } from '@/components/site/PageHeader';
import { PillLink } from '@/components/ui';
import { getAbout, getPages, getSite } from '@/content';
import { Mdx } from '@/content/Mdx';
import { DownloadIcon } from '@/components/site/icons';

export function generateMetadata(): Metadata {
  const page = getPages().about;
  return { title: page.name, description: page.intro };
}

export default function AboutPage() {
  const page = getPages().about;
  const site = getSite();
  return (
    <PageContainer width="narrow">
      <PageHeader kicker={page.kicker} title={page.title} intro={page.intro} introStyle="lede" />
      <Mdx source={getAbout().source} className="mt-10" />
      <AboutPath heading={page.pathHeading} work={site.work} education={site.education} />
      <div className="mt-10 flex flex-wrap gap-2.5">
        <PillLink href={site.resume} variant="solid" size="md">
          {page.resumeLabel} <DownloadIcon />
        </PillLink>
        {site.email ? (
          <PillLink href={`mailto:${site.email}`} size="md">
            {page.emailLabel}
          </PillLink>
        ) : null}
      </div>
    </PageContainer>
  );
}
