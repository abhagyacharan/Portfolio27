import type { AccentTitle } from '@/content';

/** A heading from content/ with its one word in the second colour. Only for large type. */
export function Accented({ title }: { title: AccentTitle }) {
  return (
    <>
      {title.before}
      <span className="text-orange">{title.accent}</span>
      {title.after}
    </>
  );
}
