import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('joins truthy class names', () => {
    expect(cn('a', 'b')).toBe('a b');
  });
  it('skips falsy values', () => {
    expect(cn('a', false, null, undefined, '', 'b')).toBe('a b');
  });
  it('lets a later Tailwind class override an earlier one', () => {
    expect(cn('px-3 text-muted', 'px-5 text-ink')).toBe('px-5 text-ink');
  });
  it('knows the custom shadow token', () => {
    expect(cn('shadow-lg', 'shadow-lift')).toBe('shadow-lift');
  });
  it('keeps the colour tokens apart from sizes', () => {
    expect(cn('text-sm text-ink', 'text-on-ink')).toBe('text-sm text-on-ink');
    expect(cn('bg-bg', 'bg-surface')).toBe('bg-surface');
  });
});
