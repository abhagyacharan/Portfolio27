'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

type PhoneMoreProps = {
  /** The grid's items, in order, each already a `<li>`'s content. */
  items: { key: string; node: ReactNode; className?: string }[];
  /** How many phones show before the button. */
  first: number;
  /** Classes for the `<ul>` (the grid). */
  className?: string;
  labels: { more: string; less: string };
};

/**
 * One grid of items. Phones show the first `first` and a "show more" button that brings the rest
 * in (they fade up into place); desktop shows them all, no button. Hidden items are
 * `display: none`, so their links are out of the tab order. Reduced motion: no fade.
 */
export function PhoneMore({ items, first, className, labels }: PhoneMoreProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ul className={className}>
        {items.map((item, index) => (
          <li
            key={item.key}
            className={cn(
              item.className,
              index >= first &&
                (open
                  ? 'motion-reduce:animate-none max-desk:animate-in max-desk:duration-500 max-desk:fade-in-0 max-desk:slide-in-from-bottom-3'
                  : 'max-desk:hidden'),
            )}
          >
            {item.node}
          </li>
        ))}
      </ul>
      {items.length > first ? (
        <div className="flex justify-center px-6 py-5 desk:hidden">
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? labels.less : labels.more}
            <ChevronDown
              aria-hidden="true"
              className={cn(
                'transition-transform duration-300 ease-out-soft motion-reduce:transition-none',
                open && 'rotate-180',
              )}
            />
          </Button>
        </div>
      ) : null}
    </>
  );
}
