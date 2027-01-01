import type { Metadata } from 'next';
import { Bar } from '@/components/studio/Bar';
import { getPages, getSite } from '@/content';
import { listEntries } from '@/server/studio/entries';
import { publishState } from '@/server/studio/publish';

// The Studio (ADR 0026). `.studio.tsx` files are routes only in `pnpm studio` (next.config.ts), so none
// of this is in the site itself.
export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: { absolute: 'Studio' },
  robots: { index: false, follow: false },
};

const BUILDS = 'https://github.com/abhagyacharan/Portfolio27/actions';

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="[--bar:68px]">
      <Bar
        state={await publishState()}
        titles={Object.fromEntries(listEntries().map(({ slug, title }) => [slug, title]))}
        siteUrl={getSite().url}
        buildsUrl={BUILDS}
        toggle={getPages().ui.theme}
      />
      <main id="main">{children}</main>
    </div>
  );
}
