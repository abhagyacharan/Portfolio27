import { describe, expect, it } from 'vitest';
import {
  centredScrollTop,
  clipPath,
  coverBox,
  coverScale,
  flipToRect,
  IDENTITY,
  isOnScreen,
  isPlainClick,
  visibleBox,
} from './flip';

const IMAGE = { width: 1600, height: 1000 };

describe('coverScale', () => {
  it('is the larger of the two axis ratios', () => {
    expect(coverScale({ width: 400, height: 200 }, { width: 1000, height: 800 })).toBe(0.4);
    expect(coverScale({ width: 200, height: 400 }, { width: 1000, height: 800 })).toBe(0.5);
  });
});

describe('flipToRect', () => {
  const viewport = { width: 1000, height: 800 };

  it('scales the layer to cover the rect and clips the other axis', () => {
    const flip = flipToRect(viewport, { x: 100, y: 200, width: 400, height: 200 });
    expect(flip).not.toBeNull();
    if (!flip) return;
    expect(flip.scale).toBe(0.4);
    expect(flip.inset).toEqual({ top: 150, right: 0, bottom: 150, left: 0 });
    expect(flip.x).toBe(100);
    expect(flip.y).toBe(140);
  });

  it('lands the visible box exactly on the rect, wide or tall', () => {
    const rects = [
      { x: 100, y: 200, width: 400, height: 200 },
      { x: 20, y: 300, width: 335, height: 419 },
      { x: 900, y: 12, width: 90, height: 38 },
      { x: -50, y: -400, width: 1100, height: 480 },
    ];
    for (const rect of rects) {
      const flip = flipToRect(viewport, rect);
      if (!flip) throw new Error('no flip');
      const box = visibleBox(viewport, flip);
      expect(box.x).toBeCloseTo(rect.x, 2);
      expect(box.y).toBeCloseTo(rect.y, 2);
      expect(box.width).toBeCloseTo(rect.width, 2);
      expect(box.height).toBeCloseTo(rect.height, 2);
      // Only one axis is ever cropped.
      expect(Math.min(flip.inset.left, flip.inset.top)).toBe(0);
    }
  });

  it('is the identity for the viewport itself', () => {
    const flip = flipToRect(viewport, { x: 0, y: 0, ...viewport }, { image: IMAGE });
    expect(flip).toEqual(IDENTITY);
  });

  it('divides the corner radius by the scale, clamped to half the short side', () => {
    expect(
      flipToRect(viewport, { x: 0, y: 0, width: 400, height: 200 }, { radius: 20 })?.radius,
    ).toBe(50);
    // A pill (999px) on a 38px-tall button: 19px on screen.
    const pill = flipToRect(viewport, { x: 0, y: 0, width: 100, height: 38 }, { radius: 999 });
    if (!pill) throw new Error('no flip');
    expect(pill.radius * pill.scale).toBeCloseTo(19, 2);
  });

  it('scales the photo so it is drawn exactly as the cell draws it', () => {
    const rect = { x: 100, y: 200, width: 400, height: 200 };
    const flip = flipToRect(viewport, rect, { image: IMAGE });
    if (!flip) throw new Error('no flip');
    // The cell: cover of 1600×1000 into 400×200 = 0.25. The layer: 0.8 (cover of the viewport),
    // times the layer scale 0.4, times the photo scale.
    expect(flip.innerScale).toBeCloseTo(0.78125, 6);
    expect(flip.scale * coverScale(viewport, IMAGE) * flip.innerScale).toBeCloseTo(
      coverScale(rect, IMAGE),
      6,
    );
  });

  it('keeps the photo covering the visible box on a phone with a portrait cell', () => {
    const phone = { width: 375, height: 812 };
    const rect = { x: 20, y: 200, width: 335, height: 419 };
    const flip = flipToRect(phone, rect, { image: IMAGE });
    if (!flip) throw new Error('no flip');
    const drawn = coverScale(phone, IMAGE) * flip.innerScale;
    const visibleWidth = phone.width - flip.inset.left - flip.inset.right;
    const visibleHeight = phone.height - flip.inset.top - flip.inset.bottom;
    expect(IMAGE.width * drawn).toBeGreaterThanOrEqual(visibleWidth - 0.01);
    expect(IMAGE.height * drawn).toBeGreaterThanOrEqual(visibleHeight - 0.01);
  });

  it('follows a photo box larger than the rect (the hover zoom)', () => {
    const rect = { x: 0, y: 0, width: 400, height: 200 };
    const plain = flipToRect(viewport, rect, { image: IMAGE });
    const zoomed = flipToRect(viewport, rect, {
      image: IMAGE,
      imageBox: { width: 412, height: 206 },
    });
    if (!plain || !zoomed) throw new Error('no flip');
    expect(zoomed.innerScale / plain.innerScale).toBeCloseTo(1.03, 5);
    expect(zoomed.scale).toBe(plain.scale);
  });

  it('returns null for an empty rect or viewport', () => {
    expect(flipToRect(viewport, { x: 0, y: 0, width: 0, height: 20 })).toBeNull();
    expect(flipToRect({ width: 0, height: 0 }, { x: 0, y: 0, width: 10, height: 20 })).toBeNull();
  });
});

describe('clipPath', () => {
  it('writes every value with a unit, so GSAP can interpolate it', () => {
    expect(clipPath({ top: 1, right: 2, bottom: 3, left: 4 }, 5)).toBe(
      'inset(1px 2px 3px 4px round 5px)',
    );
    expect(clipPath(IDENTITY.inset, 0)).toBe('inset(0px 0px 0px 0px round 0px)');
  });
});

describe('isOnScreen', () => {
  const viewport = { width: 1000, height: 800 };
  it('is true for any overlap and false outside or empty', () => {
    expect(isOnScreen({ x: 10, y: 10, width: 10, height: 10 }, viewport)).toBe(true);
    expect(isOnScreen({ x: 10, y: 790, width: 10, height: 100 }, viewport)).toBe(true);
    expect(isOnScreen({ x: 10, y: 800, width: 10, height: 100 }, viewport)).toBe(false);
    expect(isOnScreen({ x: 10, y: -100, width: 10, height: 100 }, viewport)).toBe(false);
    expect(isOnScreen({ x: 10, y: 10, width: 0, height: 0 }, viewport)).toBe(false);
  });
});

describe('centredScrollTop', () => {
  it('puts the rect in the middle of the viewport', () => {
    // 400px tall at 1200px below the current top, in an 800px viewport: 200px above and below.
    expect(centredScrollTop({ x: 0, y: 1200, width: 10, height: 400 }, 500, 800)).toBe(1500);
  });
  it('never goes above the top of the page', () => {
    expect(centredScrollTop({ x: 0, y: 50, width: 10, height: 100 }, 0, 800)).toBe(0);
  });
});

describe('isPlainClick', () => {
  const plain = {
    button: 0,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    defaultPrevented: false,
  };
  it('takes a plain left click', () => {
    expect(isPlainClick(plain)).toBe(true);
  });
  it('leaves modifier clicks, other buttons and handled clicks to the browser', () => {
    expect(isPlainClick({ ...plain, metaKey: true })).toBe(false);
    expect(isPlainClick({ ...plain, ctrlKey: true })).toBe(false);
    expect(isPlainClick({ ...plain, shiftKey: true })).toBe(false);
    expect(isPlainClick({ ...plain, altKey: true })).toBe(false);
    expect(isPlainClick({ ...plain, button: 1 })).toBe(false);
    expect(isPlainClick({ ...plain, defaultPrevented: true })).toBe(false);
  });
});

describe('coverBox', () => {
  it('is the cover-fitted photo, uncropped and centred', () => {
    expect(coverBox({ width: 375, height: 812 }, IMAGE)).toEqual({
      x: -462.1,
      y: 0,
      width: 1299.2,
      height: 812,
    });
    expect(coverBox({ width: 1600, height: 800 }, IMAGE)).toEqual({
      x: 0,
      y: -100,
      width: 1600,
      height: 1000,
    });
  });
});
