import { describe, expect, it } from 'vitest';
import { isTheme, otherTheme, resolveTheme, shouldFollowSystem, themeScript } from './theme';

describe('theme', () => {
  it('uses a stored choice over the system', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
  it('falls back to the system when nothing valid is stored', () => {
    expect(resolveTheme(null, true)).toBe('dark');
    expect(resolveTheme('blue', false)).toBe('light');
  });
  it('validates and flips', () => {
    expect(isTheme('dark')).toBe(true);
    expect(isTheme('x')).toBe(false);
    expect(otherTheme('dark')).toBe('light');
    expect(otherTheme('light')).toBe('dark');
  });
  it('follows the system only while nothing valid is stored', () => {
    expect(shouldFollowSystem(null)).toBe(true);
    expect(shouldFollowSystem('blue')).toBe(true);
    expect(shouldFollowSystem('dark')).toBe(false);
    expect(shouldFollowSystem('light')).toBe(false);
  });
  it('has a script that reads the storage key', () => {
    expect(themeScript).toContain("getItem('theme')");
    expect(themeScript).toContain('prefers-color-scheme');
  });
});
