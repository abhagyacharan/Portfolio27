import 'server-only';
import { Children, isValidElement, type ComponentProps, type ReactNode } from 'react';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { cn } from '@/lib/cn';

type Tag<T extends keyof React.JSX.IntrinsicElements> = ComponentProps<T>;

// Long-form prose: 17px / 1.7 in a 680px column (design: ProjectDetail, About).
const prose = {
  h2: ({ className, ...props }: Tag<'h2'>) => (
    <h2
      className={cn(
        'mt-14 mb-3 text-2xl leading-[1.3] font-medium tracking-[-0.02em] text-ink [&_em]:font-serif [&_em]:text-[1.12em] [&_em]:font-normal [&_em]:tracking-normal',
        className,
      )}
      {...props}
    />
  ),
  h3: ({ className, ...props }: Tag<'h3'>) => (
    <h3
      className={cn('mt-9 mb-2.5 text-[19px] leading-[1.35] font-medium text-ink', className)}
      {...props}
    />
  ),
  p: ({ className, ...props }: Tag<'p'>) => <p className={cn('mb-[18px]', className)} {...props} />,
  ul: ({ className, ...props }: Tag<'ul'>) => (
    <ul
      className={cn('mb-[18px] flex list-disc flex-col gap-2 pl-5 marker:text-muted', className)}
      {...props}
    />
  ),
  ol: ({ className, ...props }: Tag<'ol'>) => (
    <ol
      className={cn('mb-[18px] flex list-decimal flex-col gap-2 pl-5 marker:text-muted', className)}
      {...props}
    />
  ),
  a: ({ className, ...props }: Tag<'a'>) => (
    <a
      className={cn(
        'text-ink underline decoration-underline-teal underline-offset-[3px] transition-colors duration-200 ease-out-soft hover:decoration-teal',
        className,
      )}
      {...props}
    />
  ),
  code: ({ className, ...props }: Tag<'code'>) => (
    <code
      className={cn(
        'rounded-[6px] border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[0.82em] text-ink',
        className,
      )}
      {...props}
    />
  ),
  pre: ({ className, ...props }: Tag<'pre'>) => (
    <pre
      className={cn(
        'my-6 overflow-x-auto rounded-md border border-line bg-surface-2 p-4 font-mono text-sm leading-relaxed text-ink [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[1em]',
        className,
      )}
      {...props}
    />
  ),
  blockquote: ({ className, ...props }: Tag<'blockquote'>) => (
    <blockquote
      className={cn('my-6 border-l-2 border-teal pl-4 text-muted italic', className)}
      {...props}
    />
  ),
  img: ({ className, alt = '', ...props }: Tag<'img'>) => (
    // eslint-disable-next-line @next/next/no-img-element -- MDX images have unknown dimensions
    <img
      className={cn('my-9 h-auto max-w-full rounded-md border border-glass-line', className)}
      alt={alt}
      {...props}
    />
  ),
  hr: ({ className, ...props }: Tag<'hr'>) => (
    <hr className={cn('my-10 border-line', className)} {...props} />
  ),
};

/** Strip a trailing colon from a label like "Building:". */
function labelText(node: ReactNode): ReactNode {
  return typeof node === 'string' ? node.replace(/:\s*$/, '') : node;
}

// The /now list: each "- **Label:** text" item becomes a row with a mono label (design: Now).
const nowList = {
  ...prose,
  ul: ({ className, ...props }: Tag<'ul'>) => (
    <ul className={cn('border-t border-line', className)} {...props} />
  ),
  li: ({ className, children, ...props }: Tag<'li'>) => {
    const items = Children.toArray(children);
    const first = items[0];
    const hasLabel = isValidElement<{ children?: ReactNode }>(first) && first.type === 'strong';
    const rest = hasLabel ? items.slice(1) : items;
    if (typeof rest[0] === 'string') rest[0] = rest[0].replace(/^\s+/, '');
    return (
      <li
        className={cn(
          'flex flex-wrap gap-x-8 gap-y-1.5 border-b border-line py-7 text-[17px] leading-[1.6]',
          className,
        )}
        {...props}
      >
        {hasLabel ? (
          <span className="shrink-0 grow-0 basis-[140px] pt-1 label-mono">
            {Children.map(first.props.children, labelText)}
          </span>
        ) : null}
        <span className="shrink grow basis-[360px]">{rest}</span>
      </li>
    );
  },
};

type MdxProps = {
  source: string;
  /** `prose`: long-form write-ups. `now`: the labelled /now list. */
  variant?: 'prose' | 'now';
  className?: string;
};

export function Mdx({ source, variant = 'prose', className }: MdxProps) {
  return (
    <div
      className={cn(
        'max-w-[680px] text-ink',
        variant === 'prose' && 'text-[17px] leading-[1.7] [&>*:first-child]:mt-0',
        className,
      )}
    >
      <MDXRemote source={source} components={variant === 'now' ? nowList : prose} />
    </div>
  );
}
