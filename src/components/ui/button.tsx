import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/cn';

/* shadcn/ui Button, restyled to the site: pill shape, ink-on-dark solid, hairline outlines.
   Focus uses the global teal outline from globals.css. */
const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-pill border font-medium whitespace-nowrap no-underline transition-[color,background-color,border-color,opacity] duration-200 ease-out-soft disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        /* Solid ink: the one primary action in a group. */
        default: 'border-ink bg-ink text-bg hover:bg-ink/90',
        /* Hairline on a faint fill: secondary actions on subpages. */
        outline:
          'border-glass-line bg-surface-1 text-ink hover:border-line-strong hover:bg-surface-2',
        /* Quiet hairline, muted text: the home column's link row. */
        quiet: 'border-line font-normal text-muted hover:border-line-strong hover:text-ink',
        ghost: 'border-transparent text-muted hover:bg-surface-2 hover:text-ink',
        link: 'border-transparent px-0 text-ink underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-8 gap-1.5 px-3 text-[13px] [&_svg:not([class*=size-])]:size-3.5',
        default: 'h-10 px-[18px] text-sm',
        lg: 'h-11 px-5 text-sm',
        icon: 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : 'button';

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
