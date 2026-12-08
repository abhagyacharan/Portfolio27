import { describe, expect, it } from 'vitest';
import { previewEntry } from './preview';

describe('previewEntry', () => {
  it('snaps when the box is fully hidden', () => {
    expect(previewEntry(0)).toBe('snap');
    expect(previewEntry(0.005)).toBe('snap');
  });

  it('glides while the box is showing or still scaling out', () => {
    expect(previewEntry(1)).toBe('glide');
    expect(previewEntry(0.4)).toBe('glide');
    expect(previewEntry(0.02)).toBe('glide');
  });
});
