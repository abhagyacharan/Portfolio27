import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { imageSize } from './image-size';

describe('imageSize', () => {
  it('reads a PNG header', () => {
    const png = new Uint8Array(24);
    png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    new DataView(png.buffer).setUint32(16, 1440);
    new DataView(png.buffer).setUint32(20, 900);
    expect(imageSize(png)).toEqual({ width: 1440, height: 900 });
  });

  it('reads the real project JPEGs', () => {
    const dir = path.join(process.cwd(), 'public', 'projects', 'ledge');
    const jpg = readdirSync(dir).find((name) => name.endsWith('.jpg'));
    if (!jpg) return;
    const size = imageSize(readFileSync(path.join(dir, jpg)));
    expect(size?.width).toBeGreaterThan(0);
    expect(size?.height).toBeGreaterThan(0);
  });

  it('returns null for anything else', () => {
    expect(
      imageSize(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"/>')),
    ).toBeNull();
    expect(imageSize(new Uint8Array([0xff, 0xd8]))).toBeNull();
  });
});
