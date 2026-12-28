import { Marked } from '@/components/Marked';
import { SocialIcon, type SocialName } from '@/components/SocialIcon';
import { Anchor } from '@/components/parts/Loose';
import { DishPhoto } from '@/components/parts/calorease';
import { MoodPicker, PlusPicture, SafeToSpend } from '@/components/parts/ledge';
import { TaskBox } from '@/components/parts/ledge-tasks';
import { Answer } from '@/components/parts/mockr';
import { Dial, SetChip, StreakCard } from '@/components/parts/trackr';
import type { Demos, Pages, Site } from '@/content';
import { cn } from '@/lib/cn';
import { isLiveHref } from '@/lib/links';
import { fillTemplate } from '@/lib/template';

const LINK =
  'relative quiet-link text-[18px] font-semibold tracking-[-0.02em] text-muted hover:text-ink before:absolute before:-inset-x-2.5 before:-inset-y-2';

type HeroProps = {
  site: Site;
  labels: Pages['ui']['links'];
  resumeHref: string | null;
  demos: Demos;
};

/** Where a part hangs on a wide screen: always by its centre. */
const HUNG = 'desk:-translate-1/2';
/** The same on a narrow one, for those in the row under the words. */
const ROW = 'max-desk:-translate-x-1/2 max-desk:translate-y-1/2';

/**
 * The name in three rows, who I am and how to reach me, all in the middle, and on both sides the
 * loose parts: at least one from each thing I've built, about as much on the left as on the right.
 * The parts here are pictures; the working ones fly in from their apps further down
 * (src/components/parts/LooseParts.tsx). On a wide screen the whole of it is one screen (`.hero` in
 * globals.css). On a narrow one the words come first: four parts hang around the name and five under the
 * words, and some run off the sides of the screen.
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
  const lift = demos.trackr.exercises[0]!;
  return (
    <section className="hero relative wrap pt-[calc(var(--header)+12px)] desk:pt-(--header)">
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

      <div className="hero-foot flex flex-col items-center">
        <p className="mt-5 type-title desk:mt-[3.2svh]">{site.role}</p>
        <p className="hero-about mt-3 text-ink desk:mt-[2svh]">
          {site.about.split('\n\n').map((part) => (
            <span key={part}>
              <Marked text={part} />{' '}
            </span>
          ))}
        </p>
        <ul className="mt-5 flex items-center gap-6 desk:mt-[3svh]">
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

      <div className="hero-parts">
        <div className="hero-side hero-left">
          <Anchor
            id="ledge-safe"
            index={0}
            className={cn(
              HUNG,
              ROW,
              'max-desk:bottom-[calc(var(--k)*226px)] max-desk:left-[37%] max-desk:[--r:-5] max-desk:[--s:0.78] desk:top-[21%] desk:left-[52%] desk:[--r:-6] desk:[--s:1.12]',
            )}
          >
            <SafeToSpend copy={demos.ledge.safe} remaining={demos.ledge.safe.remaining} />
          </Anchor>
          <Anchor
            id="ledge-task"
            index={3}
            className={cn(
              HUNG,
              ROW,
              'w-[330px] max-desk:bottom-[calc(var(--k)*24px)] max-desk:left-[77%] max-desk:[--r:-4] max-desk:[--s:0.8] desk:top-[47%] desk:left-[55%] desk:[--r:4] desk:[--s:1.04]',
            )}
          >
            <TaskBox copy={demos.ledge.tasks} />
          </Anchor>
          <Anchor
            id="calorease-dish"
            index={5}
            className={cn(
              HUNG,
              ROW,
              'max-desk:bottom-[calc(var(--k)*126px)] max-desk:left-[82%] max-desk:[--r:9] max-desk:[--s:0.8] desk:top-[69%] desk:left-[36%] desk:[--r:-8] desk:[--s:1.08]',
            )}
          >
            <DishPhoto copy={demos.calorease} dish={demos.calorease.dishes[0]!} />
          </Anchor>
          <Anchor
            id="mockr-answer"
            index={7}
            className={cn(
              HUNG,
              ROW,
              'w-[230px] max-desk:bottom-[calc(var(--k)*272px)] max-desk:left-[98%] max-desk:w-[290px] max-desk:[--r:7] max-desk:[--s:0.72] desk:top-[90%] desk:left-[58%] desk:[--r:3] desk:[--s:1.1]',
            )}
          >
            <Answer text={demos.mockr.questions[0]!.options[1]!} correct={demos.mockr.correct} />
          </Anchor>
        </div>

        <div className="hero-side hero-right">
          <Anchor
            id="ledge-plus"
            index={1}
            className={cn(
              HUNG,
              'max-desk:top-[calc(var(--header)+12px+var(--name)*0.48)] max-desk:left-[14%] max-desk:-translate-1/2 max-desk:[--s:0.9] desk:top-[13%] desk:left-[20%] desk:[--r:-10] desk:[--s:1.55]',
            )}
          >
            <PlusPicture />
          </Anchor>
          <Anchor
            id="trackr-pr"
            index={2}
            className={cn(
              HUNG,
              'max-desk:top-[calc(var(--header)+12px+var(--name)*0.48)] max-desk:left-[86%] max-desk:-translate-1/2 max-desk:[--r:9] max-desk:[--s:0.7] desk:top-[14%] desk:left-[68%] desk:[--r:9] desk:[--s:1.4]',
            )}
          >
            <SetChip set={demos.trackr.start} pr={demos.trackr.pr} />
          </Anchor>
          <Anchor
            id="trackr-weight"
            index={4}
            className={cn(
              HUNG,
              'w-[228px] max-desk:top-[calc(var(--header)+12px+var(--name)*1.88)] max-desk:left-[calc(98%+12px)] max-desk:w-[calc(50vw-57px)] max-desk:-translate-1/2 max-desk:[--r:-8] max-desk:[--s:0.8] sm:max-desk:w-[228px] sm:max-desk:[--s:0.57] desk:top-[38%] desk:left-[50%] desk:[--r:-5] desk:[--s:1.24]',
            )}
          >
            <Dial
              name={fillTemplate(demos.trackr.weight, { unit: lift.unit })}
              value={lift.from.weight}
              step={lift.step}
              max={lift.max}
              copy={demos.trackr}
            />
          </Anchor>
          <Anchor
            id="trackr-streak"
            index={6}
            className={cn(
              HUNG,
              ROW,
              'max-desk:bottom-[calc(var(--k)*82px)] max-desk:left-[25%] max-desk:[--r:-5] max-desk:[--s:0.78] desk:top-[66%] desk:left-[50%] desk:[--r:5] desk:[--s:1.02]',
            )}
          >
            <StreakCard copy={demos.trackr} done={demos.trackr.done} />
          </Anchor>
          <Anchor
            id="ledge-mood"
            index={8}
            className={cn(
              HUNG,
              'max-desk:top-[calc(var(--header)+12px+var(--name)*1.8)] max-desk:left-[-9%] max-desk:-translate-1/2 max-desk:[--r:-9] max-desk:[--s:0.72] desk:top-[89%] desk:left-[45%] desk:[--r:-4] desk:[--s:1.04]',
            )}
          >
            <MoodPicker copy={demos.ledge.journal} chosen={demos.ledge.journal.chosen} />
          </Anchor>
        </div>
      </div>
    </section>
  );
}
