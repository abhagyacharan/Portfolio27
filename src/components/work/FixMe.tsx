'use client';

import { useState } from 'react';
import { ArrowUp } from 'lucide-react';
import type { Demos } from '@/content/demos';
import { cn } from '@/lib/cn';
import { fillTemplate } from '@/lib/template';

/** Corners, icon, label, colour. */
const DETAILS = 4;

/** A button with four things wrong with it. Every press puts one of them right. */
export function FixMe({ copy }: { copy: Demos['belief'] }) {
  const [fixed, setFixed] = useState(0);
  const left = DETAILS - fixed;
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 self-start desk:self-end">
      <button
        type="button"
        onClick={() => setFixed((value) => (value === DETAILS ? 0 : value + 1))}
        className={cn(
          'flex h-[76px] w-[230px] cursor-pointer items-center justify-center gap-3 text-[26px] leading-none font-semibold tracking-[-0.035em] transition-[border-radius,background-color,color,box-shadow,scale] duration-600 ease-spring select-none active:scale-95',
          fixed > 0 ? 'rounded-[20px]' : 'rounded-[4px_34px_12px_26px]',
          fixed > 3
            ? 'bg-on-field text-field shadow-[0_18px_34px_-16px_rgb(0_0_0/0.55)]'
            : 'bg-on-field/80 text-ledge-soft',
        )}
      >
        <span
          className={cn(
            'transition-transform duration-600 ease-spring',
            fixed < 3 && '-translate-x-4 translate-y-1.5 -rotate-4',
          )}
        >
          {copy.button}
        </span>
        <ArrowUp
          aria-hidden="true"
          strokeWidth={2.75}
          className={cn(
            'size-7 transition-transform duration-600 ease-spring',
            fixed < 2 && 'translate-x-3 -translate-y-2 scale-150 rotate-[22deg]',
          )}
        />
      </button>
      <p aria-live="polite" className="text-[17px] font-medium text-on-field-soft tabular-nums">
        <span key={fixed} className="turn block">
          {left === 0
            ? copy.done
            : left === 1
              ? copy.last
              : fillTemplate(copy.left, { count: String(left) })}
        </span>
      </p>
    </div>
  );
}
