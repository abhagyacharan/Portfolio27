import { describe, expect, it } from 'vitest';
import { opensTerminal, type HotkeyEvent } from './hotkey';

const key = (overrides: Partial<HotkeyEvent> = {}): HotkeyEvent => ({
  key: '/',
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  defaultPrevented: false,
  ...overrides,
});
const idle = { typing: false, dialogOpen: false };

describe('opensTerminal', () => {
  it('opens on a plain slash', () => {
    expect(opensTerminal(key(), idle)).toBe(true);
  });

  it('ignores other keys', () => {
    expect(opensTerminal(key({ key: '?' }), idle)).toBe(false);
    expect(opensTerminal(key({ key: 'Enter' }), idle)).toBe(false);
  });

  it('ignores the slash while typing in a text field', () => {
    expect(opensTerminal(key(), { typing: true, dialogOpen: false })).toBe(false);
  });

  it('ignores the slash while a dialog is open', () => {
    expect(opensTerminal(key(), { typing: false, dialogOpen: true })).toBe(false);
  });

  it('ignores shortcuts with modifiers, handled, composing or repeated keys', () => {
    expect(opensTerminal(key({ ctrlKey: true }), idle)).toBe(false);
    expect(opensTerminal(key({ metaKey: true }), idle)).toBe(false);
    expect(opensTerminal(key({ altKey: true }), idle)).toBe(false);
    expect(opensTerminal(key({ defaultPrevented: true }), idle)).toBe(false);
    expect(opensTerminal(key({ isComposing: true }), idle)).toBe(false);
    expect(opensTerminal(key({ repeat: true }), idle)).toBe(false);
  });
});
