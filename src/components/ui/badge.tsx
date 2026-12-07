import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/cn';

/* shadcn/ui Badge, restyled to the site. `tag` is the teal stack tag; `status` is a hairline pill
   with a live dot for states like "Syncing soon". */
const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center gap-1.5 overflow-hidden whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3',
  {
    variants: {
      variant: {
        tag: 'rounded-[6px] bg-teal-tint px-2 py-[3px] text-xs leading-normal text-teal-soft',
        status:
          'rounded-pill border border-line bg-surface-1 px-2.5 py-1 font-mono text-[11px] tracking-[0.06em] text-muted',
        outline: 'rounded-pill border border-line-dashed px-2.5 py-0.5 text-xs text-muted',
      },
    },
    defaultVariants: {
      variant: 'tag',
    },
  },
);

function Badge({
  className,
  variant = 'tag',
  asChild = false,
  ...props
}: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'span';

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
