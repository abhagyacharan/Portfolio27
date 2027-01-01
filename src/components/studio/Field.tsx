import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export const INPUT =
  'min-h-11 w-full rounded-[10px] border-[1.5px] border-line-strong bg-surface px-3 py-2 text-[16px] leading-[1.4] text-ink placeholder:text-muted hover:border-ink aria-invalid:border-orange-text';

/** What is wrong with a field, under it. */
export function Problem({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1.5 text-[15px] font-medium text-orange-text">
      {children}
    </p>
  );
}

/** A label, its control and what is wrong with it. `children` gets the props that tie them together. */
export function Field({
  id,
  label,
  hint,
  problem,
  className,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  problem?: string;
  className?: string;
  children: (props: {
    id: string;
    'aria-invalid': boolean;
    'aria-describedby': string | undefined;
  }) => ReactNode;
}) {
  const about = [hint && `${id}-hint`, problem && `${id}-problem`].filter(Boolean).join(' ');
  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(problem),
        'aria-describedby': about || undefined,
      })}
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[15px] leading-[1.35] text-muted">
          {hint}
        </p>
      ) : null}
      <Problem id={`${id}-problem`}>{problem}</Problem>
    </div>
  );
}
