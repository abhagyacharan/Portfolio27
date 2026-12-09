import type { Site } from '@/content';
import { cn } from '@/lib/cn';

type StackListProps = {
  stack: Site['stack'];
  /**
   * `rows`: one line per group, its name in the label column and square tags beside it (home).
   * Phones get the group name above one plain line of tools, so the list stays short. `columns`: a column per group with its tools listed under it (/projects).
   */
  variant: 'rows' | 'columns';
  className?: string;
};

/** The tech stack from `content/site.json`, in groups. Nothing when the list is empty. */
export function StackList({ stack, variant, className }: StackListProps) {
  if (stack.length === 0) return null;
  if (variant === 'rows') {
    return (
      <dl
        className={cn(
          'grid grid-cols-1 gap-y-1 desk:grid-cols-[minmax(0,140px)_minmax(0,1fr)] desk:gap-x-6 desk:gap-y-3',
          className,
        )}
      >
        {stack.map(({ group, items }) => (
          <div key={group} className="contents">
            <dt className="label text-muted desk:pt-1.5">{group}</dt>
            <dd className="mb-3 desk:mb-0">
              <span className="type-body-s text-ink desk:hidden">{items.join(' · ')}</span>
              <span className="hidden flex-wrap gap-1.5 desk:flex">
                {items.map((item) => (
                  <span
                    key={item}
                    className="border border-line-strong px-2 py-1 font-mono text-[12px] leading-none text-ink"
                  >
                    {item}
                  </span>
                ))}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <dl
      className={cn('grid grid-cols-2 gap-x-6 gap-y-8 desk:grid-cols-5 desk:gap-x-10', className)}
    >
      {stack.map(({ group, items }) => (
        <div key={group} className="flex min-w-0 flex-col gap-3">
          <dt className="w-fit border-b-2 border-signal pb-1.5 label text-ink">{group}</dt>
          <dd>
            <ul className="flex flex-col gap-1.5">
              {items.map((item) => (
                <li key={item} className="type-body text-ink-soft">
                  {item}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}
