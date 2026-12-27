import { Marked } from '@/components/Marked';
import { SocialIcon, type SocialName } from '@/components/SocialIcon';
import { Anchor } from '@/components/parts/Loose';
import { DishPhoto } from '@/components/parts/calorease';
import { MoodPicker, PlusPicture, SafeToSpend } from '@/components/parts/ledge';
import { Answer } from '@/components/parts/mockr';
import { SetChip, StreakCard } from '@/components/parts/trackr';
import type { Demos, Pages, Site } from '@/content';
import { cn } from '@/lib/cn';
import { isLiveHref } from '@/lib/links';

/** Quiet until it is pointed at. */
const LINK =
  'relative quiet-link text-[18px] font-semibold tracking-[-0.02em] text-muted hover:text-ink before:absolute before:-inset-x-2.5 before:-inset-y-2';

type HeroProps = {
  site: Site;
  labels: Pages['ui']['links'];
  resumeHref: string | null;
  demos: Demos;
};

/**
 * The name, one part to a line so its initials stand in a column, and around it one loose part from
 * each thing I've built. The parts here are pictures; the working ones fly in from their apps
 * further down (src/components/parts/LooseParts.tsx). Each is placed by its centre. On a wide screen
 * they keep to the space beside the name, and the whole of it is one screen (`.hero` in globals.css).
 * On a narrow one the words come first: two parts sit at the end of the shortest line of the name and
 * the rest hang under the intro, their tops just in view.
 */
export function Hero({ site, labels, resumeHref, demos }: HeroProps) {
  const lines = [site.name.accent, ...site.name.rest.split(' ')];
  const words = [
    { label: labels.contact, href: site.links.email, rule: '[--rule:var(--blue)]' },
    { label: labels.resume, href: resumeHref, rule: '[--rule:var(--orange)]' },
  ];
  const logos: { label: string; href: string | null; icon: SocialName }[] = [
    { label: labels.github, href: site.links.github, icon: 'github' },
    { label: labels.linkedin, href: site.links.linkedin, icon: 'linkedin' },
    { label: labels.x, href: site.links.x, icon: 'x' },
  ];
  // What I did, what I do, what I want next: one run of text that gets stronger as it gets closer.
  const tones = ['text-muted', 'text-ink', 'font-semibold text-ink'];
  return (
    <section className="hero relative wrap pt-[calc(var(--header)+12px)] desk:pt-[calc(var(--header)+2svh)]">
      <div className="hero-top relative max-desk:contents">
        <h1 className="hero-name relative w-fit font-[650] text-ink">
          {lines.map((line, index) => (
            <span key={line}>
              {index > 0 ? ' ' : null}
              <span className="block" style={{ animationDelay: `${index * 70}ms` }}>
                <span data-initial="" className="inline-block">
                  {line[0]}
                </span>
                {line.slice(1)}
              </span>
            </span>
          ))}
        </h1>
        <div className="hero-parts">
          <Anchor
            id="ledge-safe"
            index={0}
            className="max-desk:bottom-[calc(var(--k)*138px)] max-desk:left-[67%] max-desk:-translate-x-1/2 max-desk:translate-y-1/2 max-desk:[--r:5] max-desk:[--s:0.86] desk:top-[29%] desk:left-[48%] desk:-translate-1/2 desk:[--r:-7] desk:[--s:1.44]"
          >
            <SafeToSpend copy={demos.ledge.safe} remaining={demos.ledge.safe.remaining} />
          </Anchor>
          <Anchor
            id="trackr-streak"
            index={3}
            className="max-desk:bottom-[calc(var(--k)*62px)] max-desk:left-[31%] max-desk:-translate-x-1/2 max-desk:translate-y-1/2 max-desk:[--r:-5] max-desk:[--s:0.8] desk:top-[82%] desk:left-[77%] desk:-translate-1/2 desk:[--r:6] desk:[--s:1.38]"
          >
            <StreakCard copy={demos.trackr} done={demos.trackr.done} />
          </Anchor>
          <Anchor
            id="calorease-dish"
            index={4}
            className="max-desk:bottom-[calc(var(--k)*58px)] max-desk:left-[82%] max-desk:-translate-x-1/2 max-desk:translate-y-1/2 max-desk:[--r:9] max-desk:[--s:0.8] desk:top-[81%] desk:left-[21%] desk:-translate-1/2 desk:[--r:-9] desk:[--s:1.3]"
          >
            <DishPhoto copy={demos.calorease} dish={demos.calorease.dishes[0]!} />
          </Anchor>
          <Anchor
            id="ledge-mood"
            index={5}
            className="max-desk:hidden desk:top-[64%] desk:left-[46%] desk:-translate-1/2 desk:[--r:4] desk:[--s:1.24]"
          >
            <MoodPicker copy={demos.ledge.journal} chosen={demos.ledge.journal.chosen} />
          </Anchor>
          <Anchor
            id="mockr-answer"
            index={2}
            className="w-[230px] max-desk:hidden desk:top-[45%] desk:left-[19%] desk:-translate-1/2 desk:[--r:-6] desk:[--s:1.28]"
          >
            <Answer text={demos.mockr.questions[0]!.options[1]!} correct={demos.mockr.correct} />
          </Anchor>
          <Anchor
            id="trackr-pr"
            index={1}
            className="max-desk:top-[calc(var(--header)+12px+var(--name)*0.5)] max-desk:left-[83%] max-desk:-translate-1/2 max-desk:[--r:9] max-desk:[--s:0.95] desk:top-[42%] desk:left-[83%] desk:-translate-1/2 desk:[--r:12] desk:[--s:1.65]"
          >
            <SetChip set={demos.trackr.start} pr={demos.trackr.pr} />
          </Anchor>
          <Anchor
            id="ledge-plus"
            index={6}
            className="max-desk:top-[calc(var(--header)+12px+var(--name)*0.46)] max-desk:left-[58%] max-desk:-translate-1/2 max-desk:[--s:0.95] desk:top-[13%] desk:left-[6%] desk:-translate-1/2 desk:[--r:-12] desk:[--s:2.3]"
          >
            <PlusPicture />
          </Anchor>
        </div>
      </div>

      <div className="hero-foot mt-4 grid gap-x-12 gap-y-4 sm:mt-8 desk:mt-auto desk:grid-cols-[calc(var(--side)-48px)_minmax(0,1fr)] desk:items-baseline">
        <div>
          <p className="type-title">{site.role}</p>
          <ul className="mt-2 flex items-center gap-6 desk:mt-4">
            {words.map(({ label, href, rule }) =>
              href && isLiveHref(href) ? (
                <li key={label}>
                  <a href={href} className={cn(LINK, rule)}>
                    {label}
                  </a>
                </li>
              ) : null,
            )}
            {logos.map(({ label, href, icon }) =>
              href && isLiveHref(href) ? (
                <li key={label}>
                  <a
                    href={href}
                    aria-label={label}
                    className="-m-3 block p-3 text-muted transition-colors duration-200 hover:text-ink"
                  >
                    <SocialIcon
                      name={icon}
                      className={icon === 'github' ? 'size-[23px]' : 'size-5'}
                    />
                  </a>
                </li>
              ) : null,
            )}
          </ul>
        </div>
        <p className="hero-about max-w-[41em]">
          {site.about.split('\n\n').map((part, index) => (
            <span key={part} className={tones[index]}>
              <Marked text={part} />{' '}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
