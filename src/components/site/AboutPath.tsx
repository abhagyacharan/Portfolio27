import type { Site } from '@/content';
import { formatRange } from '@/lib/dates';

type Entry = { key: string; title: string; dates: string; sub: string };

function Row({ label, entries }: { label: string; entries: Entry[] }) {
  if (entries.length === 0) return null;
  return (
    <div className="grid gap-x-8 gap-y-1.5 border-b border-line py-6 desk:grid-cols-[140px_1fr]">
      <dt className="pt-1 label-mono">{label}</dt>
      {entries.map((entry) => (
        <dd key={entry.key} className="flex flex-col gap-1 desk:col-start-2">
          <span className="flex flex-wrap justify-between gap-x-4 gap-y-1">
            <span className="text-[17px] font-medium">{entry.title}</span>
            <span className="pt-[3px] font-mono text-xs text-muted">{entry.dates}</span>
          </span>
          <span className="text-muted">{entry.sub}</span>
        </dd>
      ))}
    </div>
  );
}

type AboutPathProps = {
  heading: string;
  labels: { work: string; education: string };
  work: Site['work'];
  education: Site['education'];
};

/** Work and education rows on the About page, from site.json. */
export function AboutPath({ heading, labels, work, education }: AboutPathProps) {
  return (
    <section aria-labelledby="path-heading" className="mt-16">
      <h2
        id="path-heading"
        className="mb-2 text-[22px] leading-[1.3] font-medium tracking-[-0.015em]"
      >
        {heading}
      </h2>
      <dl className="border-t border-line">
        <Row
          label={labels.work}
          entries={work.map((job) => ({
            key: `${job.org}-${job.start}`,
            title: `${job.role} · ${job.org}`,
            dates: formatRange(job.start, job.end),
            sub: job.summary,
          }))}
        />
        <Row
          label={labels.education}
          entries={education.map((school) => ({
            key: `${school.school}-${school.start}`,
            title: school.degree,
            dates: formatRange(school.start, school.end),
            sub: `${school.school}, ${school.place}`,
          }))}
        />
      </dl>
    </section>
  );
}
