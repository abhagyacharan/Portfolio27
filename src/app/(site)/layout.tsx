import { SubpageShell } from '@/components/site/SubpageShell';
import { getPages, getResumeHref, getSite } from '@/content';

export default function SubpageLayout({ children }: { children: React.ReactNode }) {
  return (
    <SubpageShell site={getSite()} pages={getPages()} resumeHref={getResumeHref()}>
      {children}
    </SubpageShell>
  );
}
