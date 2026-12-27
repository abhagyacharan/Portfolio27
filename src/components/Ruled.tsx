import type { ReactNode } from 'react';

/** A ruled list: what a line is about on the left, what there is to say on the right, on one rule. */
export function Ruled({ children }: { children: ReactNode }) {
  return (
    <dl className="mt-8 border-t-[1.5px] border-line-strong desk:mt-[min(3.4vw,6svh)]">
      {children}
    </dl>
  );
}

export function RuledRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-b-[1.5px] border-line-strong py-5 desk:grid desk:grid-cols-[minmax(0,3fr)_minmax(0,8fr)] desk:items-baseline desk:gap-12 desk:py-[min(1.7vw,2.2svh)]">
      <dt className="text-[25px] leading-[1.15] font-[650] tracking-[-0.04em] text-label desk:text-[clamp(26px,2.3vw,36px)]">
        {label}
      </dt>
      <dd className="mt-1.5 type-lede text-ink-soft desk:mt-0">{children}</dd>
    </div>
  );
}
