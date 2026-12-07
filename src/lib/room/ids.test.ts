import { describe, expect, it } from 'vitest';
import { ROOM_OBJECT_IDS, isRoomObjectId, parseFocus } from './ids';

describe('isRoomObjectId', () => {
  it('accepts every object id and nothing else', () => {
    for (const id of ROOM_OBJECT_IDS) expect(isRoomObjectId(id)).toBe(true);
    expect(isRoomObjectId('photos')).toBe(false);
    expect(isRoomObjectId('')).toBe(false);
    expect(isRoomObjectId(undefined)).toBe(false);
    expect(isRoomObjectId(3)).toBe(false);
  });
});

describe('parseFocus', () => {
  it('reads a known id', () => {
    expect(parseFocus('bike')).toBe('bike');
    expect(parseFocus('desk')).toBe('desk');
  });

  it('tolerates case and whitespace', () => {
    expect(parseFocus(' Records ')).toBe('records');
  });

  it('ignores unknown, empty and missing values', () => {
    expect(parseFocus('photos')).toBeNull();
    expect(parseFocus('')).toBeNull();
    expect(parseFocus(null)).toBeNull();
    expect(parseFocus(undefined)).toBeNull();
  });

  it('reads a single array value and ignores repeated ones', () => {
    expect(parseFocus(['shelf'])).toBe('shelf');
    expect(parseFocus(['shelf', 'desk'])).toBeNull();
    expect(parseFocus([])).toBeNull();
  });

  it('does not match prototype properties', () => {
    expect(parseFocus('toString')).toBeNull();
    expect(parseFocus('constructor')).toBeNull();
  });
});
