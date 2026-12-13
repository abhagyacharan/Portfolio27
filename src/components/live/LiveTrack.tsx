'use client';

import { useEffect, useState } from 'react';
import { Section } from '@/components/ui';
import { CoverArt } from './CoverArt';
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
   * Where it sits: `page` (its own row in Life's Music section), `panel` (the room's record
   * player panel, ruled off from the list under it).
   */
  variant: 'page' | 'panel';
};

/** The now-playing line, kept live in the browser. Nothing when there is no track. */
export function LiveTrack({ initial, labels, variant }: LiveTrackProps) {
  const track = useLiveTrack(initial);
  if (!track) return null;
  if (variant === 'panel') {
    return (
      <NowPlaying
        track={track}
        labels={labels}
        cover="panel"
        className="mb-4 border-b border-line pb-4"
      />
    );
  }
  return (
    <Section className="reveal">
      {/* A short row: the track on the left, its cover on the right at the albums' size, centred in
          the row with the same space above, below and to its right. */}
      <div className="flex items-center">
        <div className="min-w-0 flex-1 px-6 py-5 desk:px-10 desk:py-6">
          <NowPlaying track={track} labels={labels} />
        </div>
        {/* No cover, or one that fails: the record stand-in. */}
        <div className="shrink-0 p-5 desk:p-6">
          <CoverArt
            key={track.cover ?? 'none'}
            src={track.cover}
            size={144}
            className="size-28 desk:size-36"
          />
        </div>
      </div>
    </Section>
  );
}
