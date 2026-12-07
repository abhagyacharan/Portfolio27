/** Splits a command line into words on any run of whitespace. No quoting: no command needs it. */
export function tokenize(input: string): string[] {
  const trimmed = input.trim();
  return trimmed === '' ? [] : trimmed.split(/\s+/);
}

/** A section or project name as typed: lower case, without a trailing slash ("Projects/"). */
export function normaliseName(word: string): string {
  return word.toLowerCase().replace(/\/+$/, '');
}
