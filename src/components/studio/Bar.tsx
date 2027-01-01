'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/shell/ThemeToggle';
import { liveAction, publishAction } from '@/server/studio/actions';
import type { Change, LiveState, PublishState } from '@/server/studio/publish';
import { Ask } from './Ask';

const WHAT: Record<Change['what'], string> = {
  new: 'new',
  changed: 'changed',
  moved: 'moved to another place',
  removed: 'removed',
};
/** How often to look whether the site has it, and when to stop. */
const LOOK_EVERY = 15_000;
const GIVE_UP = 20 * 60_000;

type Sent = 'no' | 'waiting' | 'live' | 'slow';

const SENT: Record<Sent, string> = {
  no: '',
  waiting: 'Sent. The site is being built: it is live in a few minutes.',
  live: 'It is live.',
  slow: 'Sent, but the site does not show it yet.',
};

/** The top of the Studio: what is waiting to go live, and the button that sends it. */
export function Bar({
  state,
  titles,
  siteUrl,
  buildsUrl,
  toggle,
}: {
  state: PublishState;
  titles: Record<string, string>;
  siteUrl: string;
  /** Where GitHub shows the checks and builds. */
  buildsUrl: string;
  toggle: { toDark: string; toLight: string };
}) {
  const [sent, setSent] = useState<Sent>('no');
  const [problem, setProblem] = useState('');
  const { changes, others, branch } = state;
  const onMain = branch === 'main';
  const count = changes.length;

  useEffect(() => {
    if (sent !== 'waiting') return;
    const since = Date.now();
    const timer = setInterval(async () => {
      const now: LiveState = await liveAction().catch(() => 'unknown' as const);
      if (now === 'live') setSent('live');
      else if (Date.now() - since > GIVE_UP) setSent('slow');
    }, LOOK_EVERY);
    return () => clearInterval(timer);
  }, [sent]);

  async function send() {
    setProblem('');
    const answer = await publishAction();
    if (!answer.ok) setProblem(answer.message);
    else setSent('waiting');
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg">
      <div className="flex min-h-(--bar) flex-wrap items-center gap-x-6 gap-y-2 wrap py-2">
        <Link href="/studio" className="text-[22px] font-[650] tracking-[-0.03em] no-underline">
          Studio
        </Link>
        <a
          href={siteUrl}
          target="_blank"
          rel="noreferrer"
          className="quiet-link text-[16px] text-muted"
        >
          The live site
        </a>
        <p
          role="status"
          className="ml-auto max-w-[46ch] text-right text-[15px] leading-[1.3] text-ink-soft"
        >
          {problem ? <span className="font-medium text-orange-text">{problem}</span> : SENT[sent]}{' '}
          {!problem && (sent === 'waiting' || sent === 'slow') ? (
            <a
              href={buildsUrl}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
            >
              See the progress
            </a>
          ) : null}
        </p>
        {count > 0 ? (
          <Ask
            trigger={
              <button type="button" className="button button-live">
                Publish
              </button>
            }
            title="Publish to the live site?"
            action="Publish"
            onYes={send}
          >
            <ul className="flex flex-col gap-1">
              {changes.map(({ slug, what }) => (
                <li key={slug}>
                  <span className="font-semibold text-ink">{titles[slug] ?? slug}</span>,{' '}
                  {WHAT[what]}
                </li>
              ))}
            </ul>
            <p className="mt-3">Anyone can see them once they are live. Only saved changes go.</p>
            {others.length > 0 ? (
              <p className="mt-3">
                {others.length === 1 ? 'One other change' : `${others.length} other changes`} to the
                site {others.length === 1 ? 'is' : 'are'} waiting on main and will go too:{' '}
                {others.join('; ')}.
              </p>
            ) : null}
            {!onMain ? (
              <p className="mt-3 font-medium text-orange-text">
                This project is on the branch {branch || 'none'}, and publishing needs main. It will
                not send anything until you switch.
              </p>
            ) : null}
          </Ask>
        ) : (
          <p className="text-[15px] text-muted">Nothing to publish</p>
        )}
        <ThemeToggle labels={toggle} />
      </div>
    </header>
  );
}
