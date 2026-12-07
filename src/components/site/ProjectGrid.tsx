import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Badge, GlassCard, Tag } from '@/components/ui';
import type { Project } from '@/content';
import { cn } from '@/lib/cn';

export function StackTags({ stack, className }: { stack: string[]; className?: string }) {
  if (stack.length === 0) return null;
  return (
    <ul aria-label="Stack" className={cn('flex flex-wrap gap-1.5', className)}>
      {stack.map((item) => (
        <Tag as="li" key={item}>
          {item}
        </Tag>
      ))}
    </ul>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <li className="flex">
      <GlassCard
        as={Link}
        href={`/projects/${project.slug}`}
        variant="solid"
        elevation="none"
        interactive
        className="group flex min-h-[230px] w-full flex-col gap-4 p-6 text-ink no-underline"
      >
        <div className="flex items-center justify-between">
          <time dateTime={String(project.year)} className="font-mono text-xs text-muted">
            {project.year}
          </time>
          <span
            aria-hidden="true"
            className="inline-flex size-8 items-center justify-center rounded-pill border border-line text-muted transition-colors duration-200 ease-out-soft group-hover:border-line-strong group-hover:text-teal"
          >
            <ArrowUpRight className="size-4" />
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-1.5">
          <h2 className="text-[22px] leading-[1.25] font-medium tracking-[-0.015em]">
            {project.title}
          </h2>
          <p className="text-muted">{project.oneLiner}</p>
        </div>
        <StackTags stack={project.stack} />
      </GlassCard>
    </li>
  );
}

function PlaceholderCard({ project, label }: { project: Project; label: string }) {
  return (
    <li className="flex">
      <GlassCard
        variant="dashed"
        className="flex min-h-[230px] w-full flex-col gap-4 p-6 text-muted"
      >
        <Badge variant="outline">{label}</Badge>
        <div className="flex flex-1 flex-col justify-end gap-1.5">
          <h2 className="text-xl leading-[1.3] font-medium tracking-[-0.01em]">{project.title}</h2>
          <p>{project.oneLiner}</p>
        </div>
      </GlassCard>
    </li>
  );
}

export function ProjectGrid({
  projects,
  placeholderLabel,
}: {
  projects: Project[];
  placeholderLabel: string;
}) {
  return (
    <ul className="mt-9 grid grid-cols-[repeat(auto-fill,minmax(min(440px,100%),1fr))] gap-5 desk:mt-14">
      {projects.map((project) =>
        project.placeholder ? (
          <PlaceholderCard key={project.slug} project={project} label={placeholderLabel} />
        ) : (
          <ProjectCard key={project.slug} project={project} />
        ),
      )}
    </ul>
  );
}
