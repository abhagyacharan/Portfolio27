'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Cell, Section } from '@/components/ui';
import type { Pages } from '@/content';
import type { Track } from '@/lib/live';
import { NowPlaying } from './NowPlaying';

/** How often an open page asks for the track again (the server caches ListenBrainz for 10 s). */
const POLL_MS = 15_000;

function isTrack(value: unknown): value is Track {
  if (typeof value !== 'object' || value === null) return false;
  const track = value as Record<string, unknown>;
  return (
    typeof track.title === 'string' &&
    typeof track.artist === 'string' &&
    typeof track.nowPlaying === 'boolean'
  );
}

/**
 * The live track, starting from what the page rendered with and asked again every 15 s while the
 * tab is visible (and at once when it comes back), so a new song shows within seconds instead of
 * waiting for the page's one-minute refresh. A failed request keeps what is shown.
 */
function useLiveTrack(initial: Track | null): Track | null {
  const [track, setTrack] = useState(initial);
  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const load = async () => {
      try {
        const response = await fetch('/api/track', { cache: 'no-store' });
        if (!response.ok) return;
        const body = (await response.json()) as { track?: unknown };
        if (cancelled) return;
        const next = body.track === null ? null : isTrack(body.track) ? body.track : undefined;
        if (next === undefined) return;
        setTrack((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
      } catch {
        // Offline or the server is busy: keep the current line.
      }
    };
    const start = () => {
      window.clearInterval(timer);
      if (document.visibilityState !== 'visible') return;
      void load();
      timer = window.setInterval(() => void load(), POLL_MS);
    };
    // Ask at once too: the page may be up to a minute old (it is regenerated in the background),
    // so its track can be a song or two behind.
    start();
    document.addEventListener('visibilitychange', start);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', start);
    };
  }, []);
  return track;
}

type LiveTrackProps = {
  /** The live track the page rendered with (null: none yet). */
  initial: Track | null;
  labels: Pages['live']['music'];
  /**
   * Where it sits: `page` (its own row on /music), `teaser` (home: only while something is
   * playing), `panel` (the room's record player panel, ruled off from the list under it).
   */
  variant: 'page' | 'teaser' | 'panel';
  /** `teaser` only: shown instead while nothing is playing (home's albums). */
  children?: ReactNode;
};

/** The now-playing line, kept live in the browser. Nothing (or `children`) when nothing plays. */
export function LiveTrack({ initial, labels, variant, children }: LiveTrackProps) {
  const track = useLiveTrack(initial);
  if (variant === 'teaser') {
    // While a song plays it takes the albums' place, as one row like a ride.
    if (!track?.nowPlaying) return <>{children}</>;
    return <NowPlaying track={track} labels={labels} row cover="small" className="py-4" />;
  }
  if (!track) return null;
  if (variant === 'panel') {
    return (
      <NowPlaying
        track={track}
        labels={labels}
        cover="small"
        className="mb-4 border-b border-line pb-4"
      />
    );
  }
  return (
    <Section className="reveal">
      <Cell pad="lg">
        <NowPlaying track={track} labels={labels} cover="large" />
      </Cell>
    </Section>
  );
}
