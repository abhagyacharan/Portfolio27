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

/**
 * Splits text into rising word spans (inline-block, so they can move), numbering them from `start`
 * for the stagger. `tail` is glued onto the last word: punctuation that follows without a space
 * must share its span, or screen readers read a gap before it ("Aela ." instead of "Aela.").
 */
export function risingWords(
  text: string,
  start = 0,
  tail = '',
): { nodes: ReactNode[]; next: number } {
  let index = start;
  const parts = text.split(/(\s+)/);
  let last = -1;
  parts.forEach((part, key) => {
    if (part !== '' && !/^\s+$/.test(part)) last = key;
  });
  const nodes = parts.map((part, key) => {
    if (part === '' || /^\s+$/.test(part)) return part;
    const style = { '--i': index++ } as CSSProperties;
    return (
      <span key={key} className="inline-block rise" style={style}>
        {part}
        {key === last ? tail : null}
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
  // Punctuation right after the accent ("Aela.") joins the accent's last word.
  const glued = /^[^\s]+/.exec(title.after)?.[0] ?? '';
  const before = risingWords(title.before, 0);
  const accent = risingWords(title.accent, before.next, glued);
  const after = risingWords(title.after.slice(glued.length), accent.next);
  return (
    <>
      {before.nodes}
      <em className={cn('light-word', accentClassName)}>{accent.nodes}</em>
      {after.nodes}
    </>
  );
}
