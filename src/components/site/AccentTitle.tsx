import type { AccentTitle as AccentTitleValue } from '@/content';
import { cn } from '@/lib/cn';

type AccentTitleProps = {
  title: AccentTitleValue;
  /** Classes for the serif italic word (size ratio differs between the home name and page titles). */
  accentClassName?: string;
};

/** Renders `before <em>accent</em> after`, with the accent word in Instrument Serif italic. */
export function AccentTitle({ title, accentClassName }: AccentTitleProps) {
  return (
    <>
      {title.before}
      <em
        className={cn(
          'font-serif font-normal tracking-[-0.01em] italic',
          accentClassName ?? 'text-[1.08em]',
        )}
      >
        {title.accent}
      </em>
      {title.after}
    </>
  );
}
