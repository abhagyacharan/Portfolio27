import type { Metadata } from 'next';
import { Download } from 'lucide-react';
import { AboutPath } from '@/components/site/AboutPath';
import { PageContainer } from '@/components/site/PageContainer';
import { PageHeader } from '@/components/site/PageHeader';
import { RoomLink } from '@/components/site/RoomLink';
import { PillLink } from '@/components/ui';
import { getAbout, getPages, getResumeHref, getSite } from '@/content';
import { Mdx } from '@/content/Mdx';

export function generateMetadata(): Metadata {
  const page = getPages().about;
  return { title: page.name, description: page.intro };
}

export default function AboutPage() {
  const page = getPages().about;
  const site = getSite();
  const ui = getPages().ui;
  const resumeHref = getResumeHref();
  return (
    <PageContainer width="narrow">
      <PageHeader title={page.title} intro={page.intro} introStyle="lede" />
      <RoomLink id="shelf" className="mt-6" />
      <Mdx source={getAbout().source} className="mt-10" />
      <AboutPath
        heading={page.pathHeading}
        labels={{ work: ui.sections.work, education: ui.sections.education }}
        work={site.work}
        education={site.education}
      />
      <div className="mt-10 flex flex-wrap gap-2.5">
        {resumeHref ? (
          <PillLink href={resumeHref} variant="solid" size="md">
            {page.resumeLabel}
            <Download aria-hidden="true" />
          </PillLink>
        ) : null}
        {site.email ? (
          <PillLink href={`mailto:${site.email}`} size="md">
            {page.emailLabel}
          </PillLink>
        ) : null}
      </div>
    </PageContainer>
  );
}
