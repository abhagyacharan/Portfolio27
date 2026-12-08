import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SectionHeading } from '@/components/ui';
import type { Project } from '@/content';
import { HomeProjects } from './HomeProjects';
import { HomeSection } from './HomeSection';

type HomeSelectedProjectsProps = {
  heading: string;
  seeAll: string;
  projects: Project[];
};

/** The featured projects with a link to all of them. */
export function HomeSelectedProjects({ heading, seeAll, projects }: HomeSelectedProjectsProps) {
  return (
    <HomeSection labelledBy="home-projects">
      <SectionHeading
        id="home-projects"
        className="mb-5"
        aside={
          <Link
            href="/projects"
            className="group inline-flex min-h-11 items-center gap-1.5 text-[15px] text-ink no-underline underline-offset-4 hover:underline"
          >
            {seeAll}
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-[350ms] ease-out-soft group-hover:translate-x-[3px]"
            />
          </Link>
        }
      >
        {heading}
      </SectionHeading>
      <HomeProjects projects={projects} />
    </HomeSection>
  );
}
