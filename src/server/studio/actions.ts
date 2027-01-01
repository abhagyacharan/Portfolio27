'use server';

import { revalidatePath } from 'next/cache';
import { getSite } from '@/content';
import type { Draft } from '@/lib/studio/draft';
import { removeEntry, saveDraft, saveOrder, type Saved } from './entries';
import { onlyStudio } from './guard';
import { liveState, publish, type LiveState, type Published } from './publish';

/** The list, and what is waiting to be published. */
const refresh = () => revalidatePath('/studio', 'layout');

export async function saveEntryAction(draft: Draft, was: string | null): Promise<Saved> {
  await onlyStudio();
  const saved = await saveDraft(draft, was);
  if (saved.ok) refresh();
  return saved;
}

export async function saveOrderAction(slugs: string[]): Promise<void> {
  await onlyStudio();
  await saveOrder(slugs);
  refresh();
}

export async function removeEntryAction(slug: string): Promise<void> {
  await onlyStudio();
  await removeEntry(slug);
  refresh();
}

export async function publishAction(): Promise<Published> {
  await onlyStudio();
  const published = await publish();
  refresh();
  return published;
}

export async function liveAction(): Promise<LiveState> {
  await onlyStudio();
  return liveState(getSite().url);
}
