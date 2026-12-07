import type { Metadata } from 'next';
import { ArrowUpRight, Download } from 'lucide-react';
import { AboutPath } from '@/components/site/AboutPath';
import { PageHeader } from '@/components/site/PageHeader';
import { RoomLink } from '@/components/site/RoomLink';
import { Cell, Cells, PillLink, Section } from '@/components/ui';
import { getAbout, getPages, getResumeHref, getSite } from '@/content';
import { Mdx } from '@/content/Mdx';
import { isLiveHref } from '@/lib/links';

export function generateMetadata(): Metadata {
  const page = getPages().about;
  return { title: page.name, description: page.intro };
}

export default function AboutPage() {
  const pages = getPages();
  const page = pages.about;
  const { links: labels, sections } = pages.ui;
  const site = getSite();
  const resumeHref = getResumeHref();
  // The contact cell's links; placeholders ("#") and a missing email are left out.
  const contacts = [
    { label: page.emailLabel, href: site.email ? `mailto:${site.email}` : null },
    { label: labels.github, href: site.links.github },
    { label: labels.linkedin, href: site.links.linkedin },
    { label: labels.x, href: site.links.x },
  ].filter((link): link is { label: string; href: string } => isLiveHref(link.href));
  const hasContact = contacts.length > 0 || resumeHref !== null;
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} introStyle="lede" />
      <RoomLink id="shelf" />
      <Section className="reveal">
        <Cells cols={hasContact ? 'wide' : '1'}>
          <Cell pad="lg" className="desk:py-16">
            <Mdx source={getAbout().source} />
          </Cell>
          {hasContact ? (
            <Cell
              as="section"
              pad="lg"
              aria-labelledby="contact-heading"
              className="flex flex-col gap-6 desk:py-16"
            >
              <h2 id="contact-heading" className="type-title">
                {labels.contact}
              </h2>
              {contacts.length > 0 ? (
                <ul className="flex flex-col">
                  {contacts.map((link) => (
                    <li key={link.label} className="rule-t last:rule-b">
                      <a
                        href={link.href}
                        className="group flex min-h-14 items-center justify-between gap-3 text-[19px] text-ink no-underline transition-[padding] duration-[350ms] ease-out-soft motion-safe:hover:pl-2"
                      >
                        {link.label}
                        <ArrowUpRight
                          aria-hidden="true"
                          strokeWidth={1.75}
                          className="size-4 text-muted transition-colors duration-200 group-hover:text-ink"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
              {resumeHref ? (
                <PillLink href={resumeHref} variant="solid" size="md" className="self-start">
                  {page.resumeLabel}
                  <Download aria-hidden="true" strokeWidth={1.75} />
                </PillLink>
              ) : null}
            </Cell>
          ) : null}
        </Cells>
      </Section>
      <AboutPath
        heading={page.pathHeading}
        labels={{ work: sections.work, education: sections.education }}
        work={site.work}
        education={site.education}
      />
    </>
  );
}
