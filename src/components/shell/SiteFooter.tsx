import Link from 'next/link';
import type { Pages, Site } from '@/content';
import { isLiveHref } from '@/lib/links';
import { fillTemplate } from '@/lib/template';
import { BackToTop } from './BackToTop';
import { HelloLine } from './HelloLine';

type SiteFooterProps = {
  site: Site;
  ui: Pages['ui'];
  resumeHref: string | null;
};

const LINK =
  'relative quiet-link inline-flex min-h-11 items-center before:absolute before:-inset-x-2.5 before:inset-y-0 text-[16px] font-semibold sm:text-[18px] tracking-[-0.02em]';

/**
 * The end of every page: "Say hello." as large as it goes (it is the email link), and every way out,
 * on a grainy gradient of the two colours. As wide as everything else, and it stands on the bottom edge.
 */
export function SiteFooter({ site, ui, resumeHref }: SiteFooterProps) {
  const { footer, links, nav } = ui;
  const ways = [
    { label: links.email, href: site.links.email },
    { label: links.resume, href: resumeHref },
    { label: links.github, href: site.links.github },
    { label: links.linkedin, href: site.links.linkedin },
    { label: links.x, href: site.links.x },
  ].filter((link): link is { label: string; href: string } => isLiveHref(link.href));
  const pages = [
    { label: footer.pages.work, href: '/' },
    { label: footer.pages.life, href: '/life' },
  ];
  return (
    <footer className="footer-art mx-(--wrap) rounded-t-(--block) px-(--block-pad) pt-20 pb-6 text-on-night [--focus:var(--on-night)] desk:pt-[min(8rem,11svh)] desk:pb-12">
      <HelloLine
        line={footer.line}
        greetings={footer.greetings}
        href={isLiveHref(site.links.email) ? site.links.email : null}
        className="-ml-[0.04em] pb-[0.14em] text-[min(17.6vw,268px)] leading-[0.86] font-[650] tracking-[-0.06em]"
      />
      <div className="mt-20 flex flex-col justify-between gap-x-10 gap-y-2 desk:mt-[min(8rem,11svh)] desk:flex-row">
        <nav
          aria-label={nav.elsewhere}
          className="flex flex-wrap justify-between gap-x-2 sm:justify-start sm:gap-x-7"
        >
          {ways.map((link) => (
            <a key={link.label} href={link.href} className={LINK}>
              {link.label}
            </a>
          ))}
        </nav>
        <nav aria-label={footer.pages.label} className="flex gap-x-7">
          {pages.map((page) => (
            <Link key={page.href} href={page.href} className={LINK}>
              {page.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="type-small opacity-85">
          {fillTemplate(footer.credit, { name: `${site.name.rest} ${site.name.accent}` })}{' '}
          <span className="whitespace-nowrap">© {new Date().getFullYear()}</span>
        </p>
        <BackToTop label={footer.top} />
      </div>
    </footer>
  );
}
