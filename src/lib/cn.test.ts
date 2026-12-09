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
    expect(cn('shadow-lg', 'shadow-panel')).toBe('shadow-panel');
    expect(cn('shadow-panel', 'shadow-float')).toBe('shadow-float');
  });
  it('keeps the Signal colour tokens apart from sizes', () => {
    expect(cn('text-sm text-ink', 'text-signal')).toBe('text-sm text-signal');
    expect(cn('bg-bg', 'bg-field')).toBe('bg-field');
  });

  it('keeps the title sweep utilities together and apart from SVG fill', () => {
    expect(cn('fill-title fill-spectrum type-display-xl')).toBe(
      'fill-title fill-spectrum type-display-xl',
    );
    expect(cn('fill-title', 'fill-ink')).toBe('fill-title fill-ink');
  });
});
