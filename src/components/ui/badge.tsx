import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/cn';

/* shadcn/ui Badge, restyled as Signal's chips. `tag`: a mono uppercase stack or category tag.
   `status`: a hairline pill for a state like "Syncing soon"; put a `status-pulse` dot first.
   `outline`: a dashed tag for placeholders. `signal`: one live state such as "New". */
const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center overflow-hidden rounded-pill border whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3',
  {
    variants: {
      variant: {
        tag: 'min-h-7 gap-1.5 border-line px-[11px] font-mono text-[11px] tracking-[0.02em] text-ink uppercase',
        status: 'min-h-[38px] gap-[9px] border-line px-3.5 text-sm text-ink',
        outline:
          'min-h-7 gap-1.5 border-dashed border-line-strong px-[11px] font-mono text-[11px] tracking-[0.02em] text-muted uppercase',
        signal:
          'min-h-7 gap-1.5 border-signal bg-signal px-[11px] font-mono text-[11px] tracking-[0.02em] text-on-signal uppercase',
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
