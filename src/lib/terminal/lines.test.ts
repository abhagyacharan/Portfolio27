import { describe, expect, it } from 'vitest';
import { columns, displayHref, markdownLines, plainText } from './lines';

describe('columns', () => {
  it('pads the first column so the second lines up', () => {
    expect(
      columns([
        ['ls', 'list sections'],
        ['help', 'list commands'],
      ]),
    ).toEqual(['ls    list sections', 'help  list commands']);
  });

  it('handles no rows and empty second columns', () => {
    expect(columns([])).toEqual([]);
    expect(columns([['solo', '']])).toEqual(['solo']);
  });
});

describe('displayHref', () => {
  it('drops the scheme, mailto, www and trailing slashes', () => {
    expect(displayHref('https://github.com/ada/')).toBe('github.com/ada');
    expect(displayHref('http://www.linkedin.com/in/ada')).toBe('linkedin.com/in/ada');
    expect(displayHref('mailto:ada@example.com')).toBe('ada@example.com');
  });
});

describe('plainText', () => {
  it('removes bold, italics, code and links', () => {
    expect(plainText('**Building:** a _room_ with `code`')).toBe('Building: a room with code');
    expect(plainText('see [the docs](https://example.com) *now*')).toBe('see the docs now');
  });
});

describe('markdownLines', () => {
  it('reads list items as plain lines', () => {
    const source = '- **Building:** a room.\n- **Reading:** a book.\n\nAside.';
    expect(markdownLines(source)).toEqual(['Building: a room.', 'Reading: a book.']);
  });

  it('accepts other list markers and CRLF', () => {
    expect(markdownLines('* one\r\n+ two\r\n1. three')).toEqual(['one', 'two', 'three']);
  });

  it('falls back to non-empty, non-heading lines without a list', () => {
    expect(markdownLines('# Title\n\nFirst line.\n\nSecond line.')).toEqual([
      'First line.',
      'Second line.',
    ]);
  });

  it('gives nothing for an empty document', () => {
    expect(markdownLines('')).toEqual([]);
  });
});
