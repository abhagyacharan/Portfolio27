import { describe, expect, it } from 'vitest';
import { splitTitle, titleSize } from './song';

describe('splitTitle', () => {
  it('takes what is in brackets at the end off the name', () => {
    expect(splitTitle('Vizhi Veekura (From "Think Indie")')).toEqual({
      name: 'Vizhi Veekura',
      aside: '(From "Think Indie")',
    });
    expect(splitTitle('Song [Live] (feat. Someone)')).toEqual({
      name: 'Song',
      aside: '[Live] (feat. Someone)',
    });
  });
  it('leaves every other title whole', () => {
    for (const title of ['Currents', '(Interlude)', '(What) If I', 'No One Knows (Me) Yet']) {
      expect(splitTitle(title)).toEqual({ name: title, aside: null });
    }
  });
});

describe('titleSize', () => {
  it('goes down as a title gets longer', () => {
    expect(titleSize('Currents')).toBe('short');
    expect(titleSize('x'.repeat(40))).toBe('long');
    expect(titleSize('x'.repeat(90))).toBe('longest');
  });
});
