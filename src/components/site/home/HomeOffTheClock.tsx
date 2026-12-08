import { SectionHeading } from '@/components/ui';
import type { ComponentProps } from 'react';
import { HomeSection } from './HomeSection';
import { OffTheClock } from './OffTheClock';

/** The "Off the clock" section: its heading around the ride and record teasers. */
export function HomeOffTheClock({
  heading,
  ...teaser
}: { heading: string } & ComponentProps<typeof OffTheClock>) {
  return (
    <HomeSection labelledBy="home-clock">
      <SectionHeading id="home-clock" className="mb-5">
        {heading}
      </SectionHeading>
      <OffTheClock {...teaser} />
    </HomeSection>
  );
}
