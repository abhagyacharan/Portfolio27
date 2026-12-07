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
  it('knows the custom radius and shadow tokens', () => {
    expect(cn('rounded-md', 'rounded-pill')).toBe('rounded-pill');
    expect(cn('shadow-lg', 'shadow-menu')).toBe('shadow-menu');
  });
});
