import type { CSSProperties } from 'react';
import type { Demos, Pages } from '@/content';
import { splitMarks } from '@/lib/marks';
import { Details } from './Details';

/** The ways a marked word can be off before it is put right: turned, dropped, shoved, too big. */
const OFF = [
  { '--fr': '-11deg', '--fy': '0.16em' },
  { '--fr': '5deg', '--fy': '-0.34em', '--fs': '0.86' },
  { '--fr': '16deg', '--fy': '0.3em' },
  { '--fr': '180deg' },
] as unknown as CSSProperties[];

/**
 * What I believe, on one screen: the first line large, the reasons under it, and three small
 * details to try. The marked words start out crooked. The page holds still here (`hold` in globals.css) while
 * they are put right one after the other. The words are always all there and in order.
 */
export function Belief({ copy, details }: { copy: Pages['work']; details: Demos['belief'] }) {
  const title = copy.sections.belief;
  const [lead, ...rest] = copy.belief.split('\n\n');
  let fixed = 0;
  const words = (text: string) =>
    splitMarks(text).map((piece, index) => {
      if (!piece.tone) return piece.text;
      const i = fixed++;
      return (
        <span
          key={index}
          className="fix-word font-semibold whitespace-nowrap text-on-field"
          style={{ ...OFF[i % OFF.length], '--i': i } as CSSProperties}
        >
          {piece.text}
        </span>
      );
    });
  return (
    <section
      aria-labelledby="belief-heading"
      className="hold max-desk:pt-32 desk:mt-44 desk:[--hold-gap:4rem]"
    >
      <div className="hold-still wrap">
        <div className="belief flex flex-col gap-x-12 gap-y-9 rounded-(--block) bg-field px-(--block-pad) py-12 text-on-field [--focus:var(--on-field)] desk:grid desk:w-full desk:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] desk:grid-rows-[1fr_auto] desk:gap-y-6 desk:py-[min(4.6vw,8svh)]">
          <h2
            id="belief-heading"
            className="type-huge desk:max-w-[4.4em] desk:text-[min(9.4vw,17svh,180px)]"
          >
            {`${title.before}${title.accent}${title.after}`}
          </h2>
          <div className="desk:row-span-2 desk:mt-px">
            <p className="text-[27px] leading-[1.14] font-semibold tracking-[-0.035em] desk:text-[max(25px,min(3.4vw,6.4svh,56px))]">
              {words(lead!)}
            </p>
            <div className="mt-6 flex flex-col gap-4 text-[17px] leading-[1.48] text-on-field-soft desk:mt-[min(2.4vw,4svh)] desk:gap-[0.8em] desk:text-[max(15px,min(1.65vw,3svh,26px))]">
              {rest.map((paragraph) => (
                <p key={paragraph} className="max-w-[34em]">
                  {words(paragraph)}
                </p>
              ))}
            </div>
          </div>
          <Details copy={details} />
        </div>
      </div>
    </section>
  );
}
