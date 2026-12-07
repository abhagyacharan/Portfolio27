/** Largest edit distance that still counts as a typo. */
export const MAX_SUGGEST_DISTANCE = 2;

/**
 * Edit distance with adjacent swaps counted as one edit (optimal string alignment), so "sl" is
 * one edit from "ls" and "hlep" one from "help".
 */
export function editDistance(a: string, b: string): number {
  const cols = b.length + 1;
  // Row-major table: d[i * cols + j] is the distance between a[0..i) and b[0..j).
  const d = new Array<number>((a.length + 1) * cols);
  for (let i = 0; i <= a.length; i++) {
    for (let j = 0; j <= b.length; j++) {
      if (i === 0 || j === 0) {
        d[i * cols + j] = i + j;
        continue;
      }
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(
        d[(i - 1) * cols + j] + 1,
        d[i * cols + j - 1] + 1,
        d[(i - 1) * cols + j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, d[(i - 2) * cols + j - 2] + 1);
      }
      d[i * cols + j] = best;
    }
  }
  return d[a.length * cols + b.length];
}

/**
 * The candidate the visitor most likely meant, or null. A candidate that starts with the input
 * wins ("cle" → "clear"); otherwise the closest one within MAX_SUGGEST_DISTANCE edits, as long as
 * that is fewer edits than the input has letters (so "x" suggests nothing). Ties go to a
 * candidate the input abbreviates ("clr" → "clear", not "cat"), then to one with the same first
 * letter, then to the earlier one.
 */
export function suggest(input: string, candidates: readonly string[]): string | null {
  const word = input.trim().toLowerCase();
  if (word === '') return null;
  const prefixed = candidates.find((candidate) => candidate.startsWith(word));
  if (prefixed) return prefixed;
  let best: string | null = null;
  let bestScore = Infinity;
  for (const candidate of candidates) {
    // Distance first; ties prefer an abbreviation, then the same first letter.
    const distance = editDistance(word, candidate);
    const score =
      distance * 4 + (isSubsequence(word, candidate) ? 0 : 2) + (candidate[0] === word[0] ? 0 : 1);
    if (score < bestScore) {
      best = candidate;
      bestScore = score;
    }
  }
  const distance = best === null ? Infinity : editDistance(word, best);
  return distance <= MAX_SUGGEST_DISTANCE && distance < word.length ? best : null;
}

/** True when every letter of `short` appears in `long` in order ("clr" in "clear"). */
function isSubsequence(short: string, long: string): boolean {
  let i = 0;
  for (const char of long) if (char === short[i]) i++;
  return i === short.length;
}
