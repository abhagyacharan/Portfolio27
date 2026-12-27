import { describe, expect, it } from 'vitest';
import { formatRange } from './dates';

describe('formatRange', () => {
  it('shares the year when both months are in the same year', () => {
    expect(formatRange('2025-02', '2025-06')).toBe('Feb – Jun 2025');
  });

  it('shows both years when they differ', () => {
    expect(formatRange('2024-11', '2025-02')).toBe('Nov 2024 – Feb 2025');
  });

  it('handles plain years', () => {
    expect(formatRange('2021', '2025')).toBe('2021 – 2025');
    expect(formatRange('2025', '2025')).toBe('2025');
  });

  it('collapses a single month', () => {
    expect(formatRange('2025-03', '2025-03')).toBe('Mar 2025');
  });

  it('says "now" when there is no end', () => {
    expect(formatRange('2025-02')).toBe('Feb 2025 – now');
    expect(formatRange('2025-02', undefined, 'present')).toBe('Feb 2025 – present');
  });

  it('mixes a month and a plain year', () => {
    expect(formatRange('2024-09', '2025')).toBe('Sep 2024 – 2025');
  });
});
