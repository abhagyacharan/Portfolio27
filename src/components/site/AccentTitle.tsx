import type { CSSProperties, ReactNode } from 'react';
import type { AccentTitle as AccentTitleValue } from '@/content';
import { cn } from '@/lib/cn';

type AccentTitleProps = {
  title: AccentTitleValue;
  /** Extra classes for the light word. */
  accentClassName?: string;
  /** Page titles: the words rise in one after another, once, on load. */
  rise?: boolean;
};

/** Splits text into rising word spans, numbering them from `start` for the stagger. */
function risingWords(text: string, start: number): { nodes: ReactNode[]; next: number } {
  let index = start;
  const nodes = text.split(/(\s+)/).map((part, key) => {
    if (part === '' || /^\s+$/.test(part)) return part;
    const style = { '--i': index++ } as CSSProperties;
    return (
      <span key={key} className="inline-block rise" style={style}>
        {part}
      </span>
    );
  });
  return { nodes, next: index };
}

/**
 * Renders `before <em>accent</em> after`, with the accent word in Signal's light word (weight
 * 200, width 75). One per heading.
 */
export function AccentTitle({ title, accentClassName, rise = false }: AccentTitleProps) {
  if (!rise) {
    return (
      <>
        {title.before}
        <em className={cn('light-word', accentClassName)}>{title.accent}</em>
        {title.after}
      </>
    );
  }
  const before = risingWords(title.before, 0);
  const accent = risingWords(title.accent, before.next);
  const after = risingWords(title.after, accent.next);
  return (
    <>
      {before.nodes}
      <em className={cn('light-word', accentClassName)}>{accent.nodes}</em>
      {after.nodes}
    </>
  );
}
