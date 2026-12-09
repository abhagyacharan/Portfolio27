import { Cell, Section } from '@/components/ui';

type LifeSectionHeadProps = {
  /** The anchor the room, the redirects and the nav point at (`rides`, `music`, `off-the-clock`). */
  id: string;
  heading: string;
  /** One line under the heading, if the section has one. */
  lead?: string;
};

/**
 * The opening row of a Life section: the heading and its lead line, on the same 24/40px edge as
 * the rows below. It carries the section's anchor; the scroll margin clears the sticky header
 * (60px on phones, 64px on desktop) so `/life#music` lands with the heading in view.
 */
export function LifeSectionHead({ id, heading, lead }: LifeSectionHeadProps) {
  return (
    <Section id={id} aria-labelledby={`${id}-heading`} className="reveal scroll-mt-20">
      <Cell pad="none" className="flex flex-col gap-4 px-6 py-10 desk:px-10 desk:py-14">
        <h2 id={`${id}-heading`} className="type-headline">
          {heading}
        </h2>
        {lead ? <p className="max-w-[56ch] type-lede text-muted">{lead}</p> : null}
      </Cell>
    </Section>
  );
}
