import { notFound } from 'next/navigation';
import { Editor } from '@/components/studio/Editor';
import { readDraft } from '@/server/studio/entries';

export default async function EditEntry({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const draft = readDraft(slug);
  if (!draft) notFound();
  return <Editor key={slug} start={draft} isNew={false} />;
}
