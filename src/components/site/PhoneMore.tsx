'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

type PhoneMoreProps = {
  /** The part shown only after the button on phones; always shown on desktop. */
  children: ReactNode;
  labels: { more: string; less: string };
};

/**
 * Phones: hides `children` behind a "show more" button that opens it smoothly (its rows grow from
 * zero height). Desktop: always open, no button. Closed content is invisible, so its links are out
 * of the tab order. Reduced motion: opens at once.
 */
export function PhoneMore({ children, labels }: PhoneMoreProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div
        data-open={open ? '' : undefined}
        className={cn(
          'grid transition-[grid-template-rows,visibility] duration-500 ease-out-soft motion-reduce:transition-none desk:visible desk:grid-rows-[1fr]',
          open ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]',
        )}
      >
        <div className="min-h-0 overflow-hidden">{children}</div>
      </div>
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
    </>
  );
}
