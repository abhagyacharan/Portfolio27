'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { cn } from '@/lib/cn';

const SCREENS = { laptop: 1440, phone: 390 } as const;
type Screen = keyof typeof SCREENS;

function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-[10px] bg-sunk p-1">
      {(Object.entries(options) as [T, string][]).map(([key, text]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={cn(
            'min-h-9 cursor-pointer rounded-[7px] px-3 text-[15px] font-semibold text-muted hover:text-ink',
            value === key && 'bg-surface text-ink',
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

/** The real pages of the site, as they are saved on this computer, at the width of a laptop or phone. */
export function Preview({
  slug,
  version,
  stale,
}: {
  /** Null until the entry is saved for the first time. */
  slug: string | null;
  /** Goes up with every save, to load the page again. */
  version: number;
  stale: boolean;
}) {
  const [page, setPage] = useState<'entry' | 'life'>('entry');
  const [screen, setScreen] = useState<Screen>('laptop');
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!box.current) return;
    const watch = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect;
      setSize({ width, height });
    });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  const href = page === 'life' || !slug ? '/life' : `/life/${slug}`;
  // The server hears of a new entry a moment after it is saved, and until then its page is a 404.
  const [there, setThere] = useState('');
  useEffect(() => {
    if (!slug) return;
    let gone = false;
    void (async () => {
      for (let tries = 0; tries < 20 && !gone; tries += 1) {
        const answer = await fetch(href, { cache: 'no-store' }).catch(() => null);
        if (answer?.ok) break;
        await new Promise((wait) => setTimeout(wait, 700));
      }
      if (!gone) setThere(href);
    })();
    return () => {
      gone = true;
    };
  }, [href, slug]);

  const wide = SCREENS[screen];
  const scale = Math.min(1, size.width / wide);
  return (
    <section aria-label="Preview" className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Choice
          label="Page"
          options={{ entry: 'Its page', life: 'On Life' }}
          value={page}
          onChange={setPage}
        />
        <Choice
          label="Screen"
          options={{ laptop: 'Laptop', phone: 'Phone' }}
          value={screen}
          onChange={setScreen}
        />
        {slug ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="ml-auto inline-flex min-h-11 items-center gap-1.5 quiet-link text-[15px] font-semibold"
          >
            Open in a tab
            <ExternalLink aria-hidden="true" className="size-4" />
          </a>
        ) : null}
      </div>
      <div
        ref={box}
        className="relative min-h-0 flex-1 overflow-hidden rounded-[14px] border-[1.5px] border-line-strong bg-sunk"
      >
        {slug && there === href && size.width > 0 ? (
          <iframe
            key={`${href}-${screen}-${version}`}
            src={href}
            onLoad={({ currentTarget: { contentWindow: view } }) => {
              // On Life, start at this entry. A #hash would scroll the form along with it.
              const entry =
                page === 'life' && view?.document.querySelector(`#rides [href="/life/${slug}"]`);
              const top = entry ? entry.closest('li')!.getBoundingClientRect().top : 0;
              if (top > 0) view!.scrollTo({ top: top - 120, behavior: 'instant' });
            }}
            title={page === 'life' ? 'Life' : 'The page of this entry'}
            className="absolute top-0 left-1/2 origin-top border-0 bg-bg"
            style={{
              width: wide,
              height: size.height / (scale || 1),
              transform: `translateX(-50%) scale(${scale})`,
            }}
          />
        ) : null}
        {!slug || there !== href ? (
          <p className="grid h-full place-items-center p-8 text-center type-lede text-balance text-muted">
            {slug
              ? 'Loading the page…'
              : 'Save it once to see it here, as it will look on the site.'}
          </p>
        ) : null}
      </div>
      <p className="text-[15px] text-muted" role="status">
        {stale && slug ? 'You have changes that are not saved. Save to see them here.' : ' '}
      </p>
    </section>
  );
}
