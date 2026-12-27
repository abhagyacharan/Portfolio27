import { SiteShell } from '@/components/shell/SiteShell';
import { getPages, getResumeHref, getSite } from '@/content';

/** Every page: the header, the page, the footer. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell site={getSite()} pages={getPages()} resumeHref={getResumeHref()}>
      {children}
    </SiteShell>
  );
}
