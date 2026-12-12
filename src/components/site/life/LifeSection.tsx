import type { ReactNode } from 'react';
import { Cell, Section } from '@/components/ui';

type LifeSectionProps = {
  /** The anchor the room, the redirects and the nav point at (`rides`, `music`, `off-the-clock`). */
  id: string;
  heading: string;
  /** One line under the heading, if the section has one. */
  lead?: string;
  /** The section's rows (Sections of the grid, rendered as plain blocks inside this region). */
  children?: ReactNode;
};

/**
 * One Life section as one region: the opening row (the heading and its lead line, on the same
 * 24/40px edge as the rows below), then its rows. The opening row carries the section's anchor;
 * the scroll margin clears the sticky header (60px on phones, 64px on desktop) so `/life#music`
 * lands with the heading in view.
 */
export function LifeSection({ id, heading, lead, children }: LifeSectionProps) {
  return (
    <section aria-labelledby={`${id}-heading`}>
      <Section as="div" id={id} className="reveal scroll-mt-20">
        <Cell pad="none" className="flex flex-col gap-4 px-6 py-10 desk:px-10 desk:py-14">
          <h2 id={`${id}-heading`} className="type-headline text-balance max-desk:text-[42px]">
            {heading}
          </h2>
          {lead ? <p className="max-w-[56ch] type-lede text-muted">{lead}</p> : null}
        </Cell>
      </Section>
      {children}
    </section>
  );
}
