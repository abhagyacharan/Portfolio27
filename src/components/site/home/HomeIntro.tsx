import type { Site } from '@/content';
import { AccentTitle } from '../AccentTitle';
import { PinIcon } from '../icons';

type HomeIntroProps = {
  site: Site;
  kicker: string;
  statusPrefix: string;
  status: string;
};

/** Kicker, name, role, location and status pill at the top of the home text column. */
export function HomeIntro({ site, kicker, statusPrefix, status }: HomeIntroProps) {
  return (
    <header>
      <p className="mb-7 label-mono">{kicker}</p>
      <h1 className="text-[38px] leading-[1.05] font-normal tracking-[-0.02em] desk:text-[44px]">
        <AccentTitle
          title={{ before: '', accent: site.name.accent, after: ` ${site.name.rest}` }}
          accentClassName="text-[1.12em]"
        />
      </h1>
      <p className="mt-3.5 text-base text-muted">{site.role}</p>
      <p className="mt-1.5 inline-flex items-center gap-1.5 text-[13px] text-muted">
        <PinIcon />
        {site.location}
      </p>
      <p className="mt-[22px] flex w-fit items-center gap-2.5 rounded-pill border border-line bg-surface-1 py-1.5 pr-3 pl-2.5 text-[13px] text-muted">
        <span aria-hidden="true" className="size-[7px] shrink-0 rounded-pill bg-teal shadow-dot" />
        <span>
          {statusPrefix} {status}
        </span>
      </p>
    </header>
  );
}
