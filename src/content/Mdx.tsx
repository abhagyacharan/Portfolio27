import 'server-only';
import { Children, isValidElement, type ComponentProps, type ReactNode } from 'react';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { cn } from '@/lib/cn';

type Tag<T extends keyof React.JSX.IntrinsicElements> = ComponentProps<T>;

// Long-form text, Signal's Prose: 20px / 1.55 (18px on phones) in a 720px measure, display h2s,
// mono h3 labels. Orange stays out of it (spec phase 2.5 §2.3): markers and the quote rule are ink.
const prose = {
  h2: ({ className, ...props }: Tag<'h2'>) => (
    <h2
      className={cn(
        'mt-14 mb-4 text-[32px] leading-none font-semibold tracking-[-0.04em] text-ink [--opsz:96] desk:mt-[72px] desk:text-[40px] [&_em]:light-word',
        className,
      )}
      {...props}
    />
  ),
  h3: ({ className, ...props }: Tag<'h3'>) => (
    <h3 className={cn('mt-12 mb-3 label', className)} {...props} />
  ),
  p: ({ className, ...props }: Tag<'p'>) => <p className={cn('mb-6', className)} {...props} />,
  ul: ({ className, ...props }: Tag<'ul'>) => (
    <ul
      className={cn('mb-6 flex list-disc flex-col gap-2 pl-[1.1em] marker:text-muted', className)}
      {...props}
    />
  ),
  ol: ({ className, ...props }: Tag<'ol'>) => (
    <ol
      className={cn(
        'mb-6 flex list-decimal flex-col gap-2 pl-[1.1em] marker:font-mono marker:text-[0.8em] marker:text-muted',
        className,
      )}
      {...props}
    />
  ),
  a: ({ className, ...props }: Tag<'a'>) => (
    <a
      className={cn(
        'text-ink underline decoration-line-strong decoration-1 underline-offset-[3px] transition-colors duration-200 ease-out-soft hover:decoration-ink',
        className,
      )}
      {...props}
    />
  ),
  code: ({ className, ...props }: Tag<'code'>) => (
    <code
      className={cn(
        'rounded-[6px] bg-surface-alt px-[7px] py-0.5 font-mono text-[0.78em] text-ink',
        className,
      )}
      {...props}
    />
  ),
  pre: ({ className, ...props }: Tag<'pre'>) => (
    <pre
      className={cn(
        'my-8 overflow-x-auto rounded-md bg-surface-alt p-5 font-mono text-sm leading-relaxed text-ink [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[1em]',
        className,
      )}
      {...props}
    />
  ),
  blockquote: ({ className, ...props }: Tag<'blockquote'>) => (
    <blockquote
      className={cn(
        'my-12 border-l-4 border-ink pl-6 text-[24px] leading-[1.25] tracking-[-0.02em] text-ink desk:text-[28px] [&>p]:mb-0',
        className,
      )}
      {...props}
    />
  ),
  img: ({ className, alt = '', ...props }: Tag<'img'>) => (
    // eslint-disable-next-line @next/next/no-img-element -- MDX images have unknown dimensions
    <img
      className={cn('my-12 h-auto max-w-full rounded-lg border border-line', className)}
      alt={alt}
      {...props}
    />
  ),
  hr: ({ className, ...props }: Tag<'hr'>) => (
    <hr className={cn('my-12 border-dashed border-line', className)} {...props} />
  ),
};

/** Strip a trailing colon from a label like "Building:". */
function labelText(node: ReactNode): ReactNode {
  return typeof node === 'string' ? node.replace(/:\s*$/, '') : node;
}

/** Splits "- **Label:** text" into the label's children (or null) and the rest. */
function splitLabel(children: ReactNode): { label: ReactNode[] | null; rest: ReactNode[] } {
  const items = Children.toArray(children);
  const first = items[0];
  const hasLabel = isValidElement<{ children?: ReactNode }>(first) && first.type === 'strong';
  const rest = hasLabel ? items.slice(1) : items;
  if (typeof rest[0] === 'string') rest[0] = rest[0].replace(/^\s+/, '');
  return {
    label: hasLabel ? (Children.map(first.props.children, labelText) ?? null) : null,
    rest,
  };
}

// The compact labelled list: each "- **Label:** text" item becomes a row with a mono label. Used
// by the room's corkboard panel.
const nowList = {
  ...prose,
  ul: ({ className, ...props }: Tag<'ul'>) => (
    <ul className={cn('border-t border-line', className)} {...props} />
  ),
  li: ({ className, children, ...props }: Tag<'li'>) => {
    const { label, rest } = splitLabel(children);
    return (
      <li
        className={cn(
          'flex flex-wrap gap-x-8 gap-y-1.5 border-b border-line py-7 text-[17px] leading-[1.6]',
          className,
        )}
        {...props}
      >
        {label ? <span className="shrink-0 grow-0 basis-[140px] pt-1 label">{label}</span> : null}
        <span className="shrink grow basis-[360px]">{rest}</span>
      </li>
    );
  },
};

// Signal's Rows on the grid (the /now page): label / value rows divided by dashed rules, padded
// like the grid's cells so the labels line up with the page header's title. Each row fades up.
const rowsList = {
  ...prose,
  ul: ({ className, ...props }: Tag<'ul'>) => (
    <ul className={cn('divide-y divide-dashed divide-line', className)} {...props} />
  ),
  li: ({ className, children, ...props }: Tag<'li'>) => {
    const { label, rest } = splitLabel(children);
    return (
      <li
        className={cn(
          'grid reveal grid-cols-1 items-baseline gap-x-8 gap-y-2 px-6 py-6 desk:grid-cols-[200px_minmax(0,1fr)] desk:px-10 desk:py-8',
          className,
        )}
        {...props}
      >
        <span className="label">{label}</span>
        <span className="max-w-[40ch] type-lede text-ink">{rest}</span>
      </li>
    );
  },
};

type MdxProps = {
  source: string;
  /** `prose`: long-form write-ups. `rows`: the /now page's label / value rows. `now`: the
   *  compact labelled list in the room's corkboard panel. */
  variant?: 'prose' | 'rows' | 'now';
  className?: string;
};

const COMPONENTS = { prose, rows: rowsList, now: nowList } as const;

export function Mdx({ source, variant = 'prose', className }: MdxProps) {
  return (
    <div
      className={cn(
        'text-ink',
        variant === 'prose' && 'max-w-[720px] type-prose [&>*:first-child]:mt-0',
        variant === 'now' && 'max-w-[680px]',
        className,
      )}
    >
      <MDXRemote source={source} components={COMPONENTS[variant]} />
    </div>
  );
}
