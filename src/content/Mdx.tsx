import 'server-only';
import type { ComponentProps } from 'react';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { cn } from '@/lib/cn';

type Tag<T extends keyof React.JSX.IntrinsicElements> = ComponentProps<T>;

const components = {
  h2: ({ className, ...props }: Tag<'h2'>) => (
    <h2
      className={cn('mt-12 mb-4 font-serif text-3xl leading-tight text-ink', className)}
      {...props}
    />
  ),
  h3: ({ className, ...props }: Tag<'h3'>) => (
    <h3 className={cn('mt-8 mb-3 text-xl font-medium text-ink', className)} {...props} />
  ),
  p: ({ className, ...props }: Tag<'p'>) => (
    <p className={cn('my-5 leading-relaxed text-muted', className)} {...props} />
  ),
  ul: ({ className, ...props }: Tag<'ul'>) => (
    <ul
      className={cn('my-5 list-disc space-y-2 pl-6 text-muted marker:text-dim', className)}
      {...props}
    />
  ),
  ol: ({ className, ...props }: Tag<'ol'>) => (
    <ol
      className={cn('my-5 list-decimal space-y-2 pl-6 text-muted marker:text-dim', className)}
      {...props}
    />
  ),
  li: ({ className, ...props }: Tag<'li'>) => (
    <li className={cn('leading-relaxed', className)} {...props} />
  ),
  a: ({ className, ...props }: Tag<'a'>) => (
    <a
      className={cn('text-teal underline underline-offset-4 hover:text-ink', className)}
      {...props}
    />
  ),
  code: ({ className, ...props }: Tag<'code'>) => (
    <code
      className={cn(
        'rounded-[6px] bg-teal-tint px-1.5 py-0.5 font-mono text-[0.9em] text-ink',
        className,
      )}
      {...props}
    />
  ),
  pre: ({ className, ...props }: Tag<'pre'>) => (
    <pre
      className={cn(
        'my-6 overflow-x-auto rounded-md border border-line bg-teal-tint p-4 font-mono text-sm text-ink [&_code]:bg-transparent [&_code]:p-0',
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
      className={cn('my-6 h-auto max-w-full rounded-md border border-line', className)}
      alt={alt}
      {...props}
    />
  ),
  hr: ({ className, ...props }: Tag<'hr'>) => (
    <hr className={cn('my-10 border-line', className)} {...props} />
  ),
};

export function Mdx({ source }: { source: string }) {
  return <MDXRemote source={source} components={components} />;
}
