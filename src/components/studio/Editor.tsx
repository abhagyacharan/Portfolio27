'use client';

import { useEffect, useMemo, useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { checkDraft, slugify, type Draft, type Kind, type Problems } from '@/lib/studio/draft';
import { removeEntryAction, saveEntryAction } from '@/server/studio/actions';
import { Ask } from './Ask';
import { Field, INPUT } from './Field';
import { PhotoField } from './PhotoField';
import { Preview } from './Preview';

const KINDS: Record<Kind, string> = { ride: 'Ride', trip: 'Trip', outing: 'Outing' };

/** The form of one entry, beside the page it makes. */
export function Editor({ start, isNew }: { start: Draft; isNew: boolean }) {
  const router = useRouter();
  const [draft, setDraft] = useState(start);
  const [saved, setSaved] = useState(start);
  const [found, setFound] = useState<{ in: Draft; problems: Problems } | null>(null);
  const [ownAddress, setOwnAddress] = useState(false);
  const [version, setVersion] = useState(0);
  const [note, setNote] = useState('');
  const [busy, startSaving] = useTransition();
  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved), [draft, saved]);

  // What was wrong at the last save, less what has been put right since.
  const problems = useMemo((): Problems => {
    if (!found || found.in === draft) return found?.problems ?? {};
    const left = checkDraft(draft);
    return Object.fromEntries(Object.entries(left).filter(([key]) => key in found.problems));
  }, [found, draft]);

  // Closing the window or going back to the list with changes asks first.
  useEffect(() => {
    if (!dirty) return;
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', ask);
    return () => window.removeEventListener('beforeunload', ask);
  }, [dirty]);

  const set = <K extends keyof Draft>(field: K, value: Draft[K]) => {
    setNote('');
    setDraft((old) => ({ ...old, [field]: value }));
  };
  const text = (field: keyof Draft & keyof typeof draft) => ({
    value: draft[field] as string,
    onChange: ({ target }: { target: { value: string } }) => set(field, target.value as never),
  });

  function show(wrong: Problems) {
    setFound({ in: draft, problems: wrong });
    setNote(wrong.form ?? 'Not saved yet. Look at the fields marked below.');
    requestAnimationFrame(() => {
      const first = document.querySelector<HTMLElement>('[aria-invalid="true"], #photos-problem');
      first?.scrollIntoView({ block: 'center' });
      first?.focus({ preventScroll: true });
    });
  }

  function save(event: FormEvent) {
    event.preventDefault();
    const wrong = checkDraft(draft);
    if (Object.keys(wrong).length > 0) return show(wrong);
    startSaving(async () => {
      try {
        const answer = await saveEntryAction(draft, isNew ? null : start.slug);
        if (!answer.ok) return show(answer.problems);
        setFound(null);
        setDraft(answer.draft);
        setSaved(answer.draft);
        if (isNew) return router.replace(`/studio/${answer.draft.slug}`);
        setVersion((count) => count + 1);
        setNote('Saved on this computer.');
      } catch {
        setNote('It could not be saved. Is the Studio window still open?');
      }
    });
  }

  const isRide = draft.kind === 'ride';
  return (
    <form onSubmit={save} noValidate className="wrap pb-16">
      <div className="sticky top-(--bar) z-10 -mx-3 flex flex-wrap items-center gap-x-5 gap-y-2 bg-bg px-3 py-4">
        {/* A real page load, so the browser asks about changes that are not saved. */}
        {}
        <a
          href="/studio"
          className="inline-flex min-h-11 items-center gap-2 quiet-link text-[16px] font-semibold"
        >
          <ArrowLeft aria-hidden="true" className="size-5" />
          All rides and trips
        </a>
        <p role="status" className="ml-auto text-[15px] text-ink-soft">
          {note || (dirty && !isNew ? 'Not saved yet' : '')}
        </p>
        <button
          type="submit"
          disabled={busy || (!dirty && !isNew)}
          className="button disabled:cursor-default disabled:opacity-45"
        >
          {busy ? 'Saving…' : 'Save'}
        </button>
      </div>

      <div className="mt-2 grid gap-10 desk:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] desk:gap-12">
        <div className="flex min-w-0 flex-col gap-6">
          <h1 className="text-[clamp(34px,3.4vw,52px)] leading-[0.95] font-[650] tracking-[-0.04em] text-balance">
            {isNew ? `New ${KINDS[draft.kind].toLowerCase()}` : saved.title}
          </h1>

          <fieldset>
            <legend className="mb-1.5 text-[15px] font-semibold">Kind</legend>
            <div className="flex flex-wrap gap-x-6">
              {(Object.entries(KINDS) as [Kind, string][]).map(([kind, label]) => (
                <label
                  key={kind}
                  className="flex min-h-11 cursor-pointer items-center gap-2 font-medium"
                >
                  <input
                    type="radio"
                    name="kind"
                    checked={draft.kind === kind}
                    onChange={() => set('kind', kind)}
                    className="size-[18px] accent-blue"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <Field id="title" label="Title" problem={problems.title}>
            {(props) => (
              <input
                {...props}
                value={draft.title}
                onChange={({ target }) => {
                  set('title', target.value);
                  if (isNew && !ownAddress) set('slug', slugify(target.value));
                }}
                placeholder={isRide ? 'Srisailam' : 'Goa 27'}
                className={cn(INPUT, 'text-[20px] font-semibold')}
              />
            )}
          </Field>

          {isNew ? (
            <Field
              id="slug"
              label="Address"
              problem={problems.slug}
              hint={`abhagyacharan.xyz/life/${draft.slug || '…'}. It stays the same from now on.`}
            >
              {(props) => (
                <input
                  {...props}
                  value={draft.slug}
                  onChange={({ target }) => {
                    setOwnAddress(true);
                    set('slug', target.value);
                  }}
                  className={INPUT}
                />
              )}
            </Field>
          ) : null}

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="date" label={isRide ? 'Day' : 'First day'} problem={problems.date}>
              {(props) => <input {...props} type="date" {...text('date')} className={INPUT} />}
            </Field>
            {isRide ? (
              <Field id="bike" label="Bike" problem={problems.bike}>
                {(props) => <input {...props} {...text('bike')} className={INPUT} />}
              </Field>
            ) : (
              <Field id="endDate" label="Last day, if it had more" problem={problems.endDate}>
                {(props) => <input {...props} type="date" {...text('endDate')} className={INPUT} />}
              </Field>
            )}
          </div>

          {isRide ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="from" label="From" problem={problems.from}>
                  {(props) => <input {...props} {...text('from')} className={INPUT} />}
                </Field>
                <Field id="to" label="To" problem={problems.to}>
                  {(props) => <input {...props} {...text('to')} className={INPUT} />}
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-[2fr_1fr_1fr]">
                <Field
                  id="distanceKm"
                  label="Distance in km"
                  problem={problems.distanceKm}
                  className="max-sm:col-span-2"
                >
                  {(props) => (
                    <input
                      {...props}
                      {...text('distanceKm')}
                      inputMode="decimal"
                      className={INPUT}
                    />
                  )}
                </Field>
                <Field id="hours" label="Hours" problem={problems.hours}>
                  {(props) => (
                    <input {...props} {...text('hours')} inputMode="numeric" className={INPUT} />
                  )}
                </Field>
                <Field id="minutes" label="Minutes">
                  {(props) => (
                    <input {...props} {...text('minutes')} inputMode="numeric" className={INPUT} />
                  )}
                </Field>
              </div>
            </>
          ) : (
            <Field id="where" label="Where" problem={problems.where}>
              {(props) => (
                <input
                  {...props}
                  {...text('where')}
                  placeholder="Chikmagalur, Karnataka"
                  className={INPUT}
                />
              )}
            </Field>
          )}

          <Field
            id="places"
            label="Places on the way"
            hint={
              isRide
                ? 'One to a line. The page puts where you set off before them.'
                : 'One to a line.'
            }
          >
            {(props) => (
              <textarea {...props} {...text('places')} rows={4} className={cn(INPUT, 'resize-y')} />
            )}
          </Field>

          <Field
            id="story"
            label="The story"
            problem={problems.story}
            hint="An empty line starts a new paragraph."
          >
            {(props) => (
              <textarea {...props} {...text('story')} rows={8} className={cn(INPUT, 'resize-y')} />
            )}
          </Field>

          <div className="mt-6">
            <PhotoField
              value={draft}
              problems={problems}
              onChange={(change) => {
                setNote('');
                setDraft((old) => ({ ...old, ...change(old) }));
              }}
            />
          </div>

          {!isNew ? (
            <div className="mt-8 border-t border-line pt-6">
              <Ask
                trigger={
                  <button
                    type="button"
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 quiet-link text-[16px] font-semibold text-orange-text"
                  >
                    <Trash2 aria-hidden="true" className="size-5" />
                    Remove this {KINDS[saved.kind].toLowerCase()}
                  </button>
                }
                title={`Remove “${saved.title}”?`}
                action="Remove"
                onYes={async () => {
                  await removeEntryAction(start.slug);
                  setSaved(draft);
                  router.replace('/studio');
                }}
              >
                <p>
                  It leaves the live site the next time you publish. Its text and photos are kept on
                  this computer in data/studio/removed.
                </p>
              </Ask>
            </div>
          ) : null}
        </div>

        <div className="h-[80svh] min-w-0 desk:sticky desk:top-[calc(var(--bar)+84px)] desk:h-[calc(100svh-var(--bar)-104px)]">
          <Preview slug={isNew ? null : start.slug} version={version} stale={dirty} />
        </div>
      </div>
    </form>
  );
}
