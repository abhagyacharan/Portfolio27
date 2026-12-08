import { MapPin } from 'lucide-react';
import { Cell, Section } from '@/components/ui';
import type { Site } from '@/content';
import { AccentTitle } from '../AccentTitle';
import { HOME_MEASURE } from './HomeSection';

type HomeIntroProps = {
  site: Site;
  statusPrefix: string;
  status: string;
};

/** The first row: name, role, location and the current status, all on the one left grid line. */
export function HomeIntro({ site, statusPrefix, status }: HomeIntroProps) {
  return (
    <Section as="header" marks>
      <Cell pad="none" className="px-6 pt-14 pb-10 desk:px-10 desk:pt-24 desk:pb-14">
        <div className={HOME_MEASURE}>
          <h1 className="type-display-xl">
            <AccentTitle
              title={{ before: '', accent: site.name.accent, after: ` ${site.name.rest}` }}
              rise
            />
          </h1>
          <p className="mt-6 type-lede text-ink-soft">{site.role}</p>
          <p className="mt-3 inline-flex items-center gap-1.5 label">
            <MapPin aria-hidden="true" strokeWidth={1.75} className="size-3.5" />
            {site.location}
          </p>
          <p className="mt-6 flex w-fit items-center gap-[9px] rounded-pill border border-line py-2 pr-4 pl-3.5 text-sm leading-snug text-ink">
            <span aria-hidden="true" className="status-pulse" />
            <span>
              <span className="text-muted">{statusPrefix}</span> {status}
            </span>
          </p>
        </div>
      </Cell>
    </Section>
  );
}
