/** Shell operators the lexer splits out: chaining, pipes and redirects. */
export const OPERATORS = ['&&', '||', '|', ';', '>>', '>'] as const;
export type Operator = (typeof OPERATORS)[number];

/** A word, or an operator typed outside quotes. */
export type Token = { text: string; op: false } | { text: Operator; op: true };

/**
 * Splits a command line like a small shell: words on whitespace, `'…'` and `"…"` group words
 * (quotes removed), and `&&`, `||`, `|`, `;`, `>>`, `>` are operators even without spaces around
 * them. An unclosed quote runs to the end of the line.
 */
export function lex(input: string): Token[] {
  const tokens: Token[] = [];
  let word = '';
  let inWord = false;
  let quote: '"' | "'" | null = null;
  const flush = () => {
    if (inWord) tokens.push({ text: word, op: false });
    word = '';
    inWord = false;
  };
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (quote) {
      if (char === quote) quote = null;
      else word += char;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      inWord = true;
      continue;
    }
    if (/\s/.test(char)) {
      flush();
      continue;
    }
    const op = OPERATORS.find((candidate) => input.startsWith(candidate, i));
    if (op) {
      flush();
      tokens.push({ text: op, op: true });
      i += op.length - 1;
      continue;
    }
    word += char;
    inWord = true;
  }
  flush();
  return tokens;
}

/** The words of a command line, operators included as plain words. */
export function tokenize(input: string): string[] {
  return lex(input).map((token) => token.text);
}
