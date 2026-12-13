import { MarkedText } from '../MarkedText';

/**
 * What I believe: the paragraph set large on the paper with nothing around it. Regular weight and
 * open leading, so a long paragraph at this size stays easy to read. In the content, `*word*` gets a
 * hand-drawn blue underline and `_word_` an orange one (`MarkedText`).
 */
export function HomeBelief({ text }: { text: string }) {
  return (
    <p className="max-w-[36ch] text-[clamp(22px,2.5vw,34px)] leading-[1.32] font-normal tracking-[-0.018em] text-pretty text-ink">
      <MarkedText text={text} />
    </p>
  );
}
