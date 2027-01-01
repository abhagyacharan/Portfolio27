import { Editor } from '@/components/studio/Editor';
import { emptyDraft } from '@/server/studio/entries';

export default async function NewEntry({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const kind = (await searchParams).kind === 'trip' ? 'trip' : 'ride';
  // Today, where the owner is ("sv" writes dates as 2027-01-10).
  const today = new Date().toLocaleDateString('sv');
  return <Editor key={kind} start={emptyDraft(kind, today)} isNew />;
}
