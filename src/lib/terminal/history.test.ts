import { describe, expect, it } from 'vitest';
import { EMPTY_HISTORY, recordHistory, walkHistory, type History } from './history';

function withEntries(...entries: string[]): History {
  return entries.reduce((history, entry) => recordHistory(history, entry), EMPTY_HISTORY);
}

describe('recordHistory', () => {
  it('adds trimmed commands in order', () => {
    expect(withEntries('ls', ' help ').entries).toEqual(['ls', 'help']);
  });

  it('skips blank input and a repeat of the last command', () => {
    expect(withEntries('ls', '', '   ', 'ls', 'help', 'ls').entries).toEqual(['ls', 'help', 'ls']);
  });

  it('keeps only the newest entries up to the limit', () => {
    let history = EMPTY_HISTORY;
    for (const entry of ['a', 'b', 'c', 'd']) history = recordHistory(history, entry, 3);
    expect(history.entries).toEqual(['b', 'c', 'd']);
  });

  it('stops walking and forgets the draft', () => {
    const walking = walkHistory(withEntries('ls'), -1, 'he').history;
    expect(recordHistory(walking, 'help')).toMatchObject({ index: null, draft: '' });
  });
});

describe('walkHistory', () => {
  it('does nothing without history', () => {
    expect(walkHistory(EMPTY_HISTORY, -1, 'x')).toEqual({ history: EMPTY_HISTORY, value: 'x' });
    expect(walkHistory(EMPTY_HISTORY, 1, 'x')).toEqual({ history: EMPTY_HISTORY, value: 'x' });
  });

  it('walks up from the newest and stops at the oldest', () => {
    let history = withEntries('ls', 'help', 'now');
    const values: string[] = [];
    for (let i = 0; i < 4; i++) {
      const step = walkHistory(history, -1, '');
      history = step.history;
      values.push(step.value);
    }
    expect(values).toEqual(['now', 'help', 'ls', 'ls']);
  });

  it('walks back down and restores what was typed', () => {
    let history = withEntries('ls', 'help');
    history = walkHistory(history, -1, 'op').history;
    history = walkHistory(history, -1, 'help').history;
    const down1 = walkHistory(history, 1, 'ls');
    expect(down1.value).toBe('help');
    const down2 = walkHistory(down1.history, 1, 'help');
    expect(down2.value).toBe('op');
    expect(down2.history.index).toBeNull();
  });

  it('ignores down when not walking', () => {
    const history = withEntries('ls');
    expect(walkHistory(history, 1, 'typed')).toEqual({ history, value: 'typed' });
  });
});
