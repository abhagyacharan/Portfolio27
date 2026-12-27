/**
 * Marked words in site copy: `*word*` is set in blue, `_word_` in orange. The
 * markers are only for the text site; anywhere else (search descriptions, share images) the words are shown plain, with `stripMarks`.
 */
export type MarkTone = 'blue' | 'orange';
export type MarkPiece = { text: string; tone?: MarkTone };

const MARKED = /(\*[^*\n]+\*|_[^_\n]+_)/;

/** Splits text into plain pieces and marked words (with their tone), markers removed. */
export function splitMarks(text: string): MarkPiece[] {
  return text
    .split(MARKED)
    .filter((piece) => piece !== '')
    .map((piece) => {
      const marked = /^([*_])(.+)\1$/.exec(piece);
      if (!marked) return { text: piece };
      return { text: marked[2]!, tone: marked[1] === '_' ? 'orange' : 'blue' };
    });
}

/** The text with the markers removed and every word kept. */
export function stripMarks(text: string): string {
  return splitMarks(text)
    .map((piece) => piece.text)
    .join('');
}
