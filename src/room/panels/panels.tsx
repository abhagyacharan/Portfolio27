import type { ReactNode } from 'react';
import Link from 'next/link';
import { StackTags } from '@/components/site/ProjectGrid';
import { Badge } from '@/components/ui';
import { getFeaturedProjects, getMusic, getNow, getPages, getSite } from '@/content';
import { Mdx } from '@/content/Mdx';
import { formatMonthYear, formatRange } from '@/lib/dates';
import type { RoomObjectId } from '@/lib/room/ids';
import { SeeAll } from './SeeAll';

const MUSIC_COUNT = 4;

function Entry({ title, meta, children }: { title: string; meta?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-t border-line py-4 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="text-[15px] font-medium">{title}</span>
        {meta ? <span className="font-mono text-xs text-muted">{meta}</span> : null}
      </div>
      <p className="text-sm text-muted">{children}</p>
    </div>
  );
}

function DeskPanel() {
  const job = getSite().work[0];
  return (
    <>
      <ul className="flex flex-col">
        {getFeaturedProjects().map((project) => (
          <li
            key={project.slug}
            className="flex flex-col gap-2 border-t border-line py-4 first:border-t-0 first:pt-0"
          >
            <Link
              href={`/projects/${project.slug}`}
              className="text-[17px] font-medium text-ink no-underline transition-colors duration-200 hover:text-teal"
            >
              {project.title}
            </Link>
            <p className="text-sm text-muted">{project.oneLiner}</p>
            <StackTags stack={project.stack} />
          </li>
        ))}
      </ul>
      {job ? (
        <div className="border-t border-line pt-4">
          <Entry title={`${job.role} · ${job.org}`} meta={formatRange(job.start, job.end)}>
            {job.summary}
          </Entry>
        </div>
      ) : null}
    </>
  );
}

function BikePanel() {
  const copy = getPages().moves.empty;
  return (
    <div className="flex flex-col items-start gap-3">
      <Badge variant="status">
        <span aria-hidden="true" className="size-1.5 rounded-pill bg-teal shadow-dot" />
        {copy.status}
      </Badge>
      <p className="text-lg leading-snug font-medium tracking-[-0.01em]">{copy.heading}</p>
      <p className="text-sm text-muted">{copy.body}</p>
    </div>
  );
}

function RecordsPanel() {
  const entries = getMusic().slice(0, MUSIC_COUNT);
  return (
    <ul className="flex flex-col">
      {entries.map((entry, index) => (
        <li
          key={`${entry.title}-${index}`}
          className="flex flex-col border-t border-line py-3 first:border-t-0 first:pt-0"
        >
          <span className="text-[15px] font-medium">
            {entry.link ? (
              <a
                href={entry.link}
                className="text-ink no-underline transition-colors duration-200 hover:text-teal"
              >
                {entry.title}
              </a>
            ) : (
              entry.title
            )}
          </span>
          <span className="text-sm text-muted">{entry.artist}</span>
        </li>
      ))}
    </ul>
  );
}

function CorkboardPanel() {
  const now = getNow();
  const page = getPages().now;
  return (
    <>
      <Mdx source={now.source} variant="now" className="[&_li]:py-4 [&_li]:text-[15px]" />
      <p className="mt-4 font-mono text-xs text-muted">
        <time dateTime={now.updated}>
          {page.updatedLabel} {formatMonthYear(now.updated)}
        </time>
      </p>
    </>
  );
}

function ShelfPanel() {
  const site = getSite();
  return (
    <>
      <p className="text-[15px] leading-relaxed">{site.about}</p>
      <div className="mt-5 flex flex-col">
        {site.education.map((school) => (
          <Entry
            key={`${school.school}-${school.start}`}
            title={school.degree}
            meta={formatRange(school.start, school.end)}
          >
            {school.school}, {school.place}
          </Entry>
        ))}
      </div>
    </>
  );
}

const BODIES: Record<RoomObjectId, () => ReactNode> = {
  desk: DeskPanel,
  bike: BikePanel,
  records: RecordsPanel,
  corkboard: CorkboardPanel,
  shelf: ShelfPanel,
};

/** Panel content for every room object, rendered on the server and passed to the client room. */
export function roomPanels(): Record<RoomObjectId, ReactNode> {
  const { roomUi } = getPages();
  const build = (id: RoomObjectId): ReactNode => {
    const Body = BODIES[id];
    return (
      <>
        <Body />
        <SeeAll href={roomUi.objects[id].href} label={roomUi.seeAll} />
      </>
    );
  };
  return {
    shelf: build('shelf'),
    records: build('records'),
    bike: build('bike'),
    desk: build('desk'),
    corkboard: build('corkboard'),
  };
}
