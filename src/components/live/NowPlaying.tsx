import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { timeAgo, type Track } from '@/lib/live';
import { fillTemplate } from '@/lib/room/template';
import { CoverArt } from './CoverArt';
import type { Pages } from '@/content';

/**
 * The current or last played track (ListenBrainz, or the first curated entry). Rendered on the
 * server and again in the browser by LiveTrack, which keeps it live. Nothing when there is no
 * track.
 */
export function NowPlaying({
  track,
  labels,
  row = false,
  cover,
  className,
}: {
  track: Track | null;
  labels: Pages['live']['music'];
  /** One row: the track on the left, the Listen link on the right (home's Off the clock). */
  row?: boolean;
  /**
   * The album cover, when the track has one: `large` a square on the right (the /music block),
   * `small` a 48px tile on the left, like the album rows (home, the room panel).
   */
  cover?: 'large' | 'small';
  className?: string;
}) {
  if (!track) return null;
  const playedAt = !track.nowPlaying && track.playedAt ? track.playedAt : null;
  const listen = track.url ? (
    <a
      href={track.url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        'inline-flex w-fit items-center gap-1 type-body-s underline underline-offset-4',
        row ? 'min-h-11 shrink-0' : 'mt-1',
      )}
    >
      {labels.listen}
      <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={1.75} />
    </a>
  ) : null;

  const details = (
    <>
      {track.nowPlaying || playedAt ? (
        <p className="flex items-center gap-2 label">
          {track.nowPlaying ? (
            <>
              <span aria-hidden="true" className="status-pulse motion-reduce:animate-none" />
              {labels.nowPlaying}
            </>
          ) : playedAt ? (
            <time
              dateTime={playedAt}
              // "3h ago" may tick over between the server render and hydration.
              suppressHydrationWarning
            >
              {fillTemplate(labels.lastPlayed, { time: timeAgo(playedAt) })}
            </time>
          ) : null}
        </p>
      ) : null}
      <p className="type-title text-balance">{track.title}</p>
      <p className="type-body-s text-muted">{track.artist}</p>
      {!row ? listen : null}
    </>
  );
  // Keyed by the image, so a failed cover does not hide the next song's.
  const art = track.cover ? (
    <CoverArt
      key={track.cover}
      src={track.cover}
      size={cover === 'large' ? 160 : 48}
      className={cover === 'large' ? 'size-24 desk:size-40' : 'size-12'}
    />
  ) : null;
  const text = row ? (
    <div className="flex min-w-0 items-center justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1.5">{details}</div>
      {listen}
    </div>
  ) : (
    <div className="flex min-w-0 flex-col gap-1.5">{details}</div>
  );

  if (art && cover === 'large') {
    return (
      <div className={cn('flex min-w-0 items-center justify-between gap-6', className)}>
        {text}
        {art}
      </div>
    );
  }
  if (art && cover === 'small') {
    return (
      <div className={cn('flex min-w-0 items-center gap-3', className)}>
        {art}
        <div className="min-w-0 flex-1">{text}</div>
      </div>
    );
  }
  return <div className={cn('min-w-0', className)}>{text}</div>;
}
