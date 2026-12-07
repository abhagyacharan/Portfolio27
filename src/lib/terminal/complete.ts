import { argumentsFor, COMMAND_NAMES, takesArgument } from './commands';
import { tokenize } from './tokenize';
import type { TerminalData } from './types';

/**
 * What Tab does: `value` replaces the input; `options` lists the matches when there is more than
 * one (the UI prints them). With no match, `value` is the input unchanged and `options` is empty.
 */
export type Completion = { value: string; options: string[] };

/** The longest start every word shares ("clear", "contact" → "c"). */
export function commonPrefix(words: readonly string[]): string {
  if (words.length === 0) return '';
  let prefix = words[0];
  for (const word of words.slice(1)) {
    let i = 0;
    while (i < prefix.length && i < word.length && prefix[i] === word[i]) i++;
    prefix = prefix.slice(0, i);
  }
  return prefix;
}

function pick(typed: string, candidates: readonly string[]) {
  const lower = typed.toLowerCase();
  return candidates.filter((candidate) => candidate.startsWith(lower));
}

/**
 * Tab completion. While the first word is being typed it completes command names ("wh" →
 * "whoami", "g" → "git log"); after a space it completes that command's argument ("open pr" →
 * "open projects", sections before project slugs). Several matches complete as far as they agree.
 */
export function complete(
  input: string,
  data: Pick<TerminalData, 'sections' | 'projects'>,
): Completion {
  const tokens = tokenize(input);
  const endsWithSpace = /\s$/.test(input);
  const unchanged: Completion = { value: input, options: [] };

  // Completing the command itself.
  if (tokens.length <= 1 && !endsWithSpace) {
    const typed = tokens[0] ?? '';
    const matches = pick(typed, COMMAND_NAMES);
    if (matches.length === 0) return unchanged;
    if (matches.length === 1) {
      const [match] = matches;
      return { value: takesArgument(match) ? `${match} ` : match, options: [] };
    }
    const prefix = commonPrefix(matches);
    return { value: prefix.length > typed.length ? prefix : input, options: matches };
  }

  // Completing the argument: the second word only (no command takes two).
  const command = tokens[0].toLowerCase();
  const typed = endsWithSpace ? '' : (tokens[1] ?? '');
  if (tokens.length > 2 || (tokens.length === 2 && endsWithSpace)) return unchanged;
  const matches = pick(typed, argumentsFor(command, data));
  if (matches.length === 0) return unchanged;
  if (matches.length === 1) return { value: `${command} ${matches[0]}`, options: [] };
  const prefix = commonPrefix(matches);
  return {
    value: prefix.length > typed.length ? `${command} ${prefix}` : input,
    options: matches,
  };
}
