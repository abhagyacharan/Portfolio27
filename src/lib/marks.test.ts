import { describe, expect, it } from 'vitest';
import { countMarks, splitMarks, stripMarks } from './marks';

describe('marked words', () => {
  it('splits plain text and marked words, with their tones', () => {
    expect(splitMarks('a *taste* b _small details_ c')).toEqual([
      { text: 'a ' },
      { text: 'taste', tone: 'blue' },
      { text: ' b ' },
      { text: 'small details', tone: 'orange' },
      { text: ' c' },
    ]);
  });

  it('leaves text without markers as one piece', () => {
    expect(splitMarks("It's plain.")).toEqual([{ text: "It's plain." }]);
  });

  it('keeps a lone underscore or star that is not a pair', () => {
    expect(stripMarks('snake_case and 2 * 3')).toBe('snake_case and 2 * 3');
  });

  it('counts the marked words', () => {
    expect(countMarks('*a* and _b_ and c')).toBe(2);
    expect(countMarks('none')).toBe(0);
  });

  it('strips the markers and keeps the words', () => {
    expect(stripMarks('until the *accuracy* climbed, _SOTA_ models')).toBe(
      'until the accuracy climbed, SOTA models',
    );
  });
});
