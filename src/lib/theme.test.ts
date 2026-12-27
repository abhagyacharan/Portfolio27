import { describe, expect, it } from 'vitest';
import { isTheme, otherTheme, resolveTheme, themeScript } from './theme';

describe('theme', () => {
  it('is what the visitor chose', () => {
    expect(resolveTheme('light')).toBe('light');
    expect(resolveTheme('dark')).toBe('dark');
  });
  it('is dark when nothing valid is stored', () => {
    expect(resolveTheme(null)).toBe('dark');
    expect(resolveTheme('blue')).toBe('dark');
  });
  it('validates and flips', () => {
    expect(isTheme('dark')).toBe(true);
    expect(isTheme('x')).toBe(false);
    expect(otherTheme('dark')).toBe('light');
    expect(otherTheme('light')).toBe('dark');
  });
  it('has a script that reads the storage key and leaves the system out of it', () => {
    expect(themeScript).toContain("getItem('theme')");
    expect(themeScript).not.toContain('prefers-color-scheme');
  });
});
