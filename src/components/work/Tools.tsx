'use client';

import { useState } from 'react';
import { Accented } from '@/components/Accented';
import type { AccentTitle } from '@/content';
import { cn } from '@/lib/cn';
import type { Tool } from '@/lib/tools';

/** The colour each project is known by on this page. */
const DOT: Record<string, string> = {
  ledge: 'bg-ledge-orange',
  trackr: 'bg-trackr-yellow',
  'this-portfolio': 'bg-ink',
  mockr: 'bg-mockr-blue',
  calorease: 'bg-calorease-violet',
  'health-insurance-rag': 'bg-transparent shadow-[inset_0_0_0_2px_var(--ink)]',
};

/**
 * The tools, large, each with a dot per project it went into. Point at (or press) a project and
 * only what it is made of stays lit.
 */
export function Tools({
  heading,
  groups,
  projects,
}: {
  heading: AccentTitle;
  groups: { group: string; tools: Tool[] }[];
  projects: { slug: string; title: string }[];
}) {
  const [pinned, setPinned] = useState<string | null>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  const lit = pointed ?? pinned;
  return (
    <section aria-labelledby="tools-heading" className="wrap pt-32 desk:pt-44">
      <div className="flex flex-col gap-8 desk:flex-row desk:items-end desk:justify-between desk:gap-12">
        <h2
          id="tools-heading"
          className="type-huge desk:text-[clamp(54px,min(8vw,15svh),132px)] desk:whitespace-nowrap"
        >
          <Accented title={heading} />
        </h2>
        <div
          role="group"
          aria-labelledby="tools-heading"
          className="-mx-3 flex flex-wrap desk:max-w-[400px] desk:justify-end"
        >
          {projects.map(({ slug, title }) => (
            <button
              key={slug}
              type="button"
              aria-pressed={pinned === slug}
              onClick={() => setPinned((now) => (now === slug ? null : slug))}
              onPointerEnter={(event) => event.pointerType === 'mouse' && setPointed(slug)}
              onPointerLeave={() => setPointed(null)}
              className={cn(
                'flex h-11 cursor-pointer items-center gap-2 px-3 text-[16px] font-semibold tracking-[-0.01em] transition-opacity duration-300',
                lit && lit !== slug && 'opacity-45',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'size-3 rounded-full transition-[scale] duration-500 ease-spring',
                  DOT[slug],
                  lit === slug && 'scale-150',
                )}
              />
              {title}
            </button>
          ))}
        </div>
      </div>
      <dl className="mt-14 flex flex-col gap-9 desk:mt-[min(5vw,6svh)] desk:gap-[min(1.4vw,2.4svh)]">
        {groups.map(({ group, tools }) => (
          <div
            key={group}
            className="desk:grid desk:grid-cols-[15%_minmax(0,1fr)] desk:items-baseline"
          >
            <dt className="mb-1.5 text-[17px] font-semibold text-muted">{group}</dt>
            <dd className="flex flex-wrap gap-x-[0.55em] gap-y-1 text-[clamp(30px,4.5vw,40px)] leading-[1.06] font-[600] tracking-[-0.045em] desk:flex-nowrap desk:text-[min(3.9vw,7.2svh,64px)]">
              {tools.map(({ name, usedBy }) => (
                <span
                  key={name}
                  className={cn(
                    'inline-flex items-start whitespace-nowrap transition-[opacity,translate] duration-400 ease-out-soft',
                    lit && !usedBy.includes(lit) && 'opacity-15',
                  )}
                >
                  {name}
                  <span aria-hidden="true" className="mt-[0.2em] ml-[0.1em] flex gap-[3px]">
                    {usedBy.map((slug) => (
                      <i
                        key={slug}
                        className={cn(
                          'size-[max(7px,0.15em)] rounded-full transition-[scale] duration-500 ease-spring',
                          DOT[slug],
                          lit === slug && 'scale-160',
                        )}
                      />
                    ))}
                  </span>
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
