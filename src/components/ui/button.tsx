import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/cn';

/* shadcn/ui Button, restyled as Signal's pill buttons. Focus uses the global signal outline from
   globals.css. Put `data-arrow` on an arrow icon inside and it turns to point out on hover. */
const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-pill border-[1.5px] leading-none font-medium whitespace-nowrap no-underline transition-[color,background-color,border-color,transform] duration-200 ease-out-soft motion-safe:hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_[data-arrow]]:transition-transform [&_[data-arrow]]:duration-[350ms] [&_[data-arrow]]:ease-out-soft hover:[&_[data-arrow]]:translate-x-[3px] hover:[&_[data-arrow]]:-rotate-45",
  {
    variants: {
      variant: {
        /* Solid ink: the one main action in a view. Turns signal on hover. */
        solid: 'border-ink bg-ink text-bg hover:border-signal hover:bg-signal hover:text-on-signal',
        /* Hairline outline: secondary actions. Fills with ink on hover. */
        ghost:
          'border-line-strong bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-bg',
        /* Signal fill: an action inside an ink block. At most one per view. */
        signal:
          'border-signal bg-signal text-on-signal hover:border-ink hover:bg-ink hover:text-bg',
        /* Bare text link with the button's sizing. */
        link: 'border-transparent px-0 text-ink underline-offset-4 hover:translate-y-0 hover:underline',
      },
      size: {
        /* 40px (44px on touch screens), for toolbars and the header. */
        sm: 'h-10 px-4 text-sm pointer-coarse:h-11',
        /* 48px. */
        default: 'h-12 px-[22px] text-base',
        /* 44px circle; give it an aria-label. */
        icon: 'size-11',
      },
    },
    defaultVariants: {
      variant: 'solid',
      size: 'default',
    },
  },
);

function Button({
  className,
  variant = 'solid',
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
