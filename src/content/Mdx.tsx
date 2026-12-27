import 'server-only';
import type { ComponentProps } from 'react';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { cn } from '@/lib/cn';

type Tag<T extends keyof React.JSX.IntrinsicElements> = ComponentProps<T>;

// Long-form text: 19px (18px on phones) in a comfortable measure, with the site's own headings.
const prose = {
  h2: ({ className, ...props }: Tag<'h2'>) => (
    <h2
      className={cn(
        'mt-14 mb-4 text-[32px] leading-[1.04] font-[650] tracking-[-0.045em] desk:mt-20 desk:mb-6 desk:text-[48px]',
        className,
      )}
      {...props}
    />
  ),
  h3: ({ className, ...props }: Tag<'h3'>) => (
    <h3 className={cn('mt-10 mb-3 type-title', className)} {...props} />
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
        'mb-6 flex list-decimal flex-col gap-2 pl-[1.1em] marker:font-bold marker:text-muted',
        className,
      )}
      {...props}
    />
  ),
  a: ({ className, ...props }: Tag<'a'>) => (
    <a
      className={cn(
        'text-ink underline decoration-line-strong decoration-2 underline-offset-4 transition-colors duration-200 ease-out-soft hover:decoration-ink',
        className,
      )}
      {...props}
    />
  ),
  code: ({ className, ...props }: Tag<'code'>) => (
    <code
      className={cn(
        'rounded-[6px] bg-sunk px-[7px] py-0.5 font-mono text-[0.78em] text-ink',
        className,
      )}
      {...props}
    />
  ),
  pre: ({ className, ...props }: Tag<'pre'>) => (
    <pre
      className={cn(
        'my-8 overflow-x-auto rounded-md bg-sunk p-5 font-mono text-sm leading-relaxed text-ink [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[1em]',
        className,
      )}
      {...props}
    />
  ),
  blockquote: ({ className, ...props }: Tag<'blockquote'>) => (
    <blockquote
      className={cn(
        'my-12 text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-ink desk:text-[34px] [&>p]:mb-0',
        className,
      )}
      {...props}
    />
  ),
  img: ({ className, alt = '', ...props }: Tag<'img'>) => (
    // eslint-disable-next-line @next/next/no-img-element -- MDX images have unknown dimensions
    <img className={cn('my-12 h-auto max-w-full rounded-md', className)} alt={alt} {...props} />
  ),
  hr: ({ className, ...props }: Tag<'hr'>) => (
    <hr className={cn('my-12 border-t-2 border-line', className)} {...props} />
  ),
};

type MdxProps = {
  source: string;
  /** `prose`: long write-ups. `lead`: a few paragraphs, set large. */
  variant?: 'prose' | 'lead';
  className?: string;
};

export function Mdx({ source, variant = 'prose', className }: MdxProps) {
  return (
    <div
      className={cn(
        'text-ink',
        '[&>*:first-child]:mt-0 [&>*:last-child]:mb-0',
        variant === 'prose' && 'max-w-[68ch] text-[18px] leading-[1.6] desk:text-[19px]',
        variant === 'lead' &&
          'max-w-[30em] type-lede desk:text-[32px] desk:leading-[1.3] desk:tracking-[-0.025em]',
        className,
      )}
    >
      <MDXRemote source={source} components={prose} />
    </div>
  );
}
