/** Space between columns in printed tables. */
const GAP = 2;

/** Pads the first column so the second lines up: [["ls", "list"], ["help", "this"]]. */
export function columns(rows: readonly (readonly [string, string])[]): string[] {
  const width = rows.reduce((max, [first]) => Math.max(max, first.length), 0);
  return rows.map(([first, second]) => `${first.padEnd(width + GAP)}${second}`.trimEnd());
}

/** A link as it reads in a terminal: no scheme, no "mailto:", no trailing slash. */
export function displayHref(href: string): string {
  return href
    .trim()
    .replace(/^mailto:/i, '')
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '');
}

/** Removes inline Markdown (bold, italics, code, links) and leaves the words. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(\*|_)(.+?)\1/g, '$2')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * The lines of a short Markdown document as plain text: its list items if it has any (the now
 * page is a list), otherwise its non-empty, non-heading lines.
 */
export function markdownLines(source: string): string[] {
  const rows = source.split(/\r?\n/).map((row) => row.trim());
  const items = rows.filter((row) => /^([-*+]|\d+\.)\s+/.test(row));
  const picked =
    items.length > 0
      ? items.map((row) => row.replace(/^([-*+]|\d+\.)\s+/, ''))
      : rows.filter((row) => row !== '' && !row.startsWith('#'));
  return picked.map(plainText).filter((line) => line !== '');
}
