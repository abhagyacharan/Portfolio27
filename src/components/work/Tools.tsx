'use client';

import { useState } from 'react';
import { Accented } from '@/components/Accented';
import { Clue } from '@/components/Clue';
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
 * only what it is made of stays lit. On a phone the groups are small lists, two to a row.
 */
export function Tools({
  heading,
  clue,
  groups,
  projects,
}: {
  heading: AccentTitle;
  clue: { mouse: string; touch: string };
  groups: { group: string; tools: Tool[] }[];
  projects: { slug: string; title: string }[];
}) {
  const [pinned, setPinned] = useState<string | null>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  const lit = pointed ?? pinned;
  const hint = (
    <>
      <span className="pointer-coarse:hidden">{clue.mouse}</span>
      <span className="hidden pointer-coarse:inline">{clue.touch}</span>
    </>
  );
  return (
    <section aria-labelledby="tools-heading" className="wrap pt-32 desk:pt-44">
      <div className="flex flex-col gap-8 desk:flex-row desk:items-end desk:justify-between desk:gap-12">
        <h2
          id="tools-heading"
          className="rise type-huge desk:text-[clamp(54px,min(8vw,15svh),132px)] desk:whitespace-nowrap"
        >
          <Accented title={heading} />
        </h2>
        <div className="desk:max-w-[400px]">
          <Clue
            point="down"
            className="mb-5 ml-auto translate-x-(--out) rotate-3 whitespace-nowrap max-desk:hidden"
          >
            {hint}
          </Clue>
          <div
            role="group"
            aria-labelledby="tools-heading"
            className="-mx-3 flex flex-wrap desk:justify-end"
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
                  'flex h-[34px] cursor-pointer items-center gap-2 px-3 text-[16px] font-semibold tracking-[-0.01em] transition-opacity duration-300 desk:h-11',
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
            {/* Small, at the end of the last line: the projects and the tools come first. */}
            <Clue
              point="up"
              className="mr-3 ml-auto gap-1.5 self-center text-[14px] text-muted desk:hidden [&_svg]:mb-0 [&_svg]:size-7"
            >
              <span className="block max-w-[7.5em]">{hint}</span>
            </Clue>
          </div>
        </div>
      </div>
      <dl className="mt-(--after-heading) grid grid-cols-2 gap-x-4 gap-y-9 desk:flex desk:flex-col desk:gap-[min(1.4vw,2.4svh)]">
        {groups.map(({ group, tools }) => (
          <div
            key={group}
            className="rise desk:grid desk:grid-cols-[15%_minmax(0,1fr)] desk:items-baseline"
          >
            <dt className="mb-2 text-[16px] font-semibold text-muted sm:text-[17px] desk:mb-1.5">
              {group}
            </dt>
            <dd className="flex flex-col gap-2 text-[clamp(18px,5.4vw,30px)] leading-[1.2] font-[600] tracking-[-0.025em] desk:flex-row desk:gap-x-[0.55em] desk:gap-y-1 desk:text-[min(3.9vw,7.2svh,64px)] desk:leading-[1.06] desk:tracking-[-0.045em]">
              {tools.map(({ name, usedBy }) => (
                <span
                  key={name}
                  className={cn(
                    'inline-flex items-start whitespace-nowrap transition-[opacity,translate] duration-400 ease-out-soft',
                    lit && !usedBy.includes(lit) && 'opacity-15',
                  )}
                >
                  {name}
                  <span
                    aria-hidden="true"
                    className="mt-[0.2em] ml-[0.2em] flex gap-[2px] desk:ml-[0.1em] desk:gap-[3px]"
                  >
                    {usedBy.map((slug) => (
                      <i
                        key={slug}
                        className={cn(
                          'size-[max(6px,0.3em)] rounded-full transition-[scale] duration-500 ease-spring desk:size-[max(7px,0.15em)]',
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
