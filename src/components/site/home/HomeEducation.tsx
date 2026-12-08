import { SectionHeading } from '@/components/ui';
import type { Site } from '@/content';
import { formatRange } from '@/lib/dates';
import { HomeRow } from './HomeRow';
import { HomeSection } from './HomeSection';

/** Schools and degrees as rows. */
export function HomeEducation({
  heading,
  education,
}: {
  heading: string;
  education: Site['education'];
}) {
  return (
    <HomeSection labelledBy="home-education">
      <SectionHeading id="home-education" className="mb-5">
        {heading}
      </SectionHeading>
      <ul>
        {education.map((school) => (
          <HomeRow
            key={`${school.school}-${school.start}`}
            title={school.degree}
            meta={formatRange(school.start, school.end)}
            sub={`${school.school}, ${school.place}`}
          />
        ))}
      </ul>
    </HomeSection>
  );
}
