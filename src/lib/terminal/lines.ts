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

/**
 * A Markdown (MDX) body as the lines `cat` prints: headings keep their `#`, list items their
 * marker, each paragraph becomes one line, blocks are separated by one blank line, inline Markdown
 * is removed. Code fences print as they are; import, export and JSX lines are dropped.
 */
export function markdownText(source: string): string[] {
  const blocks: string[][] = [];
  let block: string[] = [];
  let paragraph: string[] = [];
  let fenced = false;
  const endParagraph = () => {
    if (paragraph.length > 0) block.push(plainText(paragraph.join(' ')));
    paragraph = [];
  };
  const endBlock = () => {
    endParagraph();
    if (block.length > 0) blocks.push(block);
    block = [];
  };
  for (const raw of source.split(/\r?\n/)) {
    const row = raw.trim();
    if (row.startsWith('```')) {
      endBlock();
      fenced = !fenced;
      continue;
    }
    if (fenced) {
      block.push(raw.trimEnd());
      continue;
    }
    if (row === '') {
      endBlock();
      continue;
    }
    if (/^(import|export)\s/.test(row) || row.startsWith('<')) continue;
    const heading = /^(#{1,6})\s+(.*)$/.exec(row);
    if (heading) {
      endBlock();
      blocks.push([`${heading[1]} ${plainText(heading[2])}`]);
      continue;
    }
    const item = /^([-*+]|\d+\.)\s+(.*)$/.exec(row);
    if (item) {
      endParagraph();
      const marker = /^\d/.test(item[1]) ? item[1] : '-';
      block.push(`${marker} ${plainText(item[2])}`);
      continue;
    }
    paragraph.push(row);
  }
  endBlock();
  return blocks.flatMap((lines, index) => (index === 0 ? lines : ['', ...lines]));
}

/** Bytes of a file's text (UTF-8, lines joined with newlines), for `ls -l`. */
export function byteSize(lines: readonly { text: string }[]): number {
  const text = lines.map((line) => `${line.text}\n`).join('');
  return new TextEncoder().encode(text).length;
}

/** A size the way `ls -lh` prints it: 512, 1.2K, 3.4M. */
export function humanSize(bytes: number): string {
  if (bytes < 1024) return String(bytes);
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}K`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}M`;
}
