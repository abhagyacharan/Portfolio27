import { describe, expect, it } from 'vitest';
import { ROOM_LAYOUT, isPhoneWidth } from './layout';

describe('isPhoneWidth', () => {
  it('matches the desk breakpoint (phone below 900 px)', () => {
    expect(ROOM_LAYOUT.deskBreakpoint).toBe(900);
    expect(isPhoneWidth(375)).toBe(true);
    expect(isPhoneWidth(899)).toBe(true);
    expect(isPhoneWidth(900)).toBe(false);
    expect(isPhoneWidth(1440)).toBe(false);
  });
});
