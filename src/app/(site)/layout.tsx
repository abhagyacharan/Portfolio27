import { SubpageShell } from '@/components/site/SubpageShell';
import { getPages, getSite } from '@/content';

export default function SubpageLayout({ children }: { children: React.ReactNode }) {
  return (
    <SubpageShell site={getSite()} pages={getPages()}>
      {children}
    </SubpageShell>
  );
}
