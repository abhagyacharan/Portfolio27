import { Download } from 'lucide-react';
import { PillLink, SectionHeading } from '@/components/ui';
import type { Site } from '@/content';
import { formatRange } from '@/lib/dates';
import { HomeRow } from './HomeRow';
import { HomeSection } from './HomeSection';

type HomeWorkProps = {
  heading: string;
  work: Site['work'];
  /** The résumé link, or null when there is no résumé. */
  resume: { href: string; label: string } | null;
};

/** Work history as rows, with the résumé download below. */
export function HomeWork({ heading, work, resume }: HomeWorkProps) {
  return (
    <HomeSection labelledBy="home-work">
      <SectionHeading id="home-work" className="mb-5">
        {heading}
      </SectionHeading>
      <ul>
        {work.map((job) => (
          <HomeRow
            key={`${job.org}-${job.start}`}
            title={`${job.role} · ${job.org}`}
            meta={formatRange(job.start, job.end)}
            sub={job.summary}
          />
        ))}
      </ul>
      {resume ? (
        <div className="mt-7">
          <PillLink href={resume.href}>
            {resume.label}
            <Download aria-hidden="true" strokeWidth={1.75} />
          </PillLink>
        </div>
      ) : null}
    </HomeSection>
  );
}
