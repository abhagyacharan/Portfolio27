import type { Pages, Site } from '@/content';
import { isLiveHref } from '@/lib/links';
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
 * The end of every page: "Say hello." as large as it goes (it is the email link), and where else I am,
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
  return (
    <footer className="footer-art mx-(--wrap) rounded-t-(--block) px-(--block-pad) pt-20 pb-6 text-on-night [--focus:var(--on-night)] desk:pt-[min(8rem,11svh)] desk:pb-12">
      <HelloLine
        line={footer.line}
        greetings={footer.greetings}
        href={isLiveHref(site.links.email) ? site.links.email : null}
        className="-ml-[0.04em] pb-[0.14em] text-[min(17.6vw,268px)] leading-[0.86] font-[650] tracking-[-0.06em] max-sm:text-[38vw] max-sm:leading-none"
      />
      <nav
        aria-label={nav.elsewhere}
        className="mt-16 flex flex-wrap justify-between gap-x-2 sm:mt-20 sm:justify-start sm:gap-x-7 desk:mt-[min(8rem,11svh)]"
      >
        {ways.map((link) => (
          <a key={link.label} href={link.href} className={LINK}>
            {link.label}
          </a>
        ))}
      </nav>
      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="type-small opacity-85">
          <span className="block">{footer.credit}</span>{' '}
          <span className="block whitespace-nowrap">
            {site.name.rest} {site.name.accent} © {new Date().getFullYear()}
          </span>
        </p>
        <BackToTop label={footer.top} />
      </div>
    </footer>
  );
}
