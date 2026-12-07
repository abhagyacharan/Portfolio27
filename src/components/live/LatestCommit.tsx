import { ArrowUpRight, GitCommitHorizontal } from 'lucide-react';
import type { Pages } from '@/content';
import { timeAgo } from '@/lib/live/format';
import type { Commit } from '@/lib/live/types';

/**
 * The latest public commit: repo, message, time ago and a link to it. Renders nothing without a
 * commit. Uses only inherited text tokens, so it reads on paper, in the blue field and in the
 * room's ink panel.
 */
export function LatestCommit({
  commit,
  labels,
  className,
}: {
  commit: Commit | null;
  labels: Pages['live']['github'];
  className?: string;
}) {
  if (!commit) return null;
  const ago = timeAgo(commit.at);
  return (
    <section
      aria-label={labels.heading}
      className={['flex flex-col gap-2', className].filter(Boolean).join(' ')}
    >
      <p className="flex items-center gap-2 label">
        <GitCommitHorizontal aria-hidden="true" size={16} strokeWidth={1.75} />
        <span className="min-w-0 break-all">{commit.repo}</span>
        {ago ? (
          <>
            <span aria-hidden="true">·</span>
            <time dateTime={commit.at} className="whitespace-nowrap">
              {ago}
            </time>
          </>
        ) : null}
      </p>
      <p className="type-body-s break-words">{commit.message}</p>
      <a
        href={commit.url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex w-fit items-center gap-1 type-body-s text-muted underline underline-offset-4"
      >
        {labels.view}
        <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.75} />
      </a>
    </section>
  );
}
