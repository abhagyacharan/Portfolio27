import type { AccentTitle as AccentTitleValue } from '@/content';
import { cn } from '@/lib/cn';
import { AccentTitle } from '../AccentTitle';
import { FillTitle } from '../FillTitle';

/**
 * A large section title on Work (Things I've built, What I believe): the light accent word, the
 * name's orange and blue sweep when it scrolls into view, and the orange underline under the
 * accent once the sweep reaches it. Left aligned on the section's grid line like every heading.
 */
export function WorkTitle({
  id,
  title,
  className,
}: {
  id: string;
  title: AccentTitleValue;
  className?: string;
}) {
  return (
    <FillTitle
      as="h2"
      id={id}
      onView
      className={cn(
        'fill-title fill-spectrum type-display-l title-inverted text-balance max-desk:text-[46px]',
        className,
      )}
    >
      <AccentTitle title={title} />
    </FillTitle>
  );
}
