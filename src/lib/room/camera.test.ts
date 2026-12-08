import { describe, expect, it } from 'vitest';
import {
  CAMERA,
  cameraOffset,
  easeFactor,
  focusOffset,
  frustum,
  projectToCanvas,
  viewHeight,
  type FocusOffsetInput,
} from './camera';

describe('viewHeight', () => {
  it('shows at least 14 units tall on wide canvases', () => {
    expect(viewHeight(1.6)).toBe(14);
    expect(viewHeight(2.5)).toBe(14);
  });

  it('grows on narrow canvases so 13.4 units always fit across', () => {
    expect(viewHeight(0.5)).toBeCloseTo(26.8);
    expect(viewHeight(390 / 844) * (390 / 844)).toBeCloseTo(13.4);
  });

  it('falls back for a zero or broken aspect', () => {
    expect(viewHeight(0)).toBe(14);
    expect(viewHeight(Number.NaN)).toBe(14);
  });
});

describe('frustum', () => {
  it('is centred and matches the view height and aspect', () => {
    const f = frustum(2);
    expect(f.top).toBeCloseTo(7);
    expect(f.bottom).toBeCloseTo(-7);
    expect(f.right).toBeCloseTo(14);
    expect(f.left).toBeCloseTo(-14);
  });
});

describe('cameraOffset', () => {
  it('puts the camera at the given distance', () => {
    const out: [number, number, number] = [0, 0, 0];
    cameraOffset(CAMERA.theta, CAMERA.phi, CAMERA.distance, out);
    expect(Math.hypot(...out)).toBeCloseTo(30);
    // theta = 45°: equal x and z, above the room.
    expect(out[0]).toBeCloseTo(out[2]);
    expect(out[1]).toBeGreaterThan(0);
  });
});

describe('projectToCanvas', () => {
  it('puts the camera target in the middle', () => {
    const p = projectToCanvas(CAMERA.home, 1.6);
    expect(p.x).toBeCloseTo(50);
    expect(p.y).toBeCloseTo(50);
  });

  it('keeps the room and the road beside it inside the 1600×1000 still', () => {
    const corners = [
      [-4.36, 6.05, -4.36], // top of the back corner
      [-4.36, 6.05, 4.2], // left wall, front top
      [-4.36, -0.85, 4.2], // left front, bottom of the base
      [4.2, 6.05, -4.36], // back wall, right top
      [-4.36, -0.85, 7.3], // the road's plinth, left front
      [4.2, -0.85, 7.3], // the road's plinth, right front
      [4.2, -0.85, 4.2], // the road's plinth, right back
    ] as const;
    for (const corner of corners) {
      const p = projectToCanvas(corner, 1.6);
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(100);
      expect(p.y).toBeGreaterThan(0);
      expect(p.y).toBeLessThan(100);
    }
  });

  it('puts the left wall on the left and the back wall on the right', () => {
    expect(projectToCanvas([-3.6, 1, -1.15], 1.6).x).toBeLessThan(50);
    expect(projectToCanvas([3.1, 3, -4.17], 1.6).x).toBeGreaterThan(50);
  });

  it('spreads points out when zoomed in', () => {
    const near = projectToCanvas([0.7, 3.4, -3.55], 1.6, 1);
    const far = projectToCanvas([0.7, 3.4, -3.55], 1.6, 2);
    expect(Math.abs(far.x - 50)).toBeCloseTo(2 * Math.abs(near.x - 50));
  });
});

describe('focusOffset', () => {
  const base: FocusOffsetInput = {
    width: 1000,
    height: 800,
    frustumWidth: 20,
    zoom: 2,
    phone: false,
    panelWidth: 420,
    panelGap: 20,
    sheetHeight: 400,
  };
  const out = { right: 0, up: 0 };

  it('moves the target right by half the panel and gap on desktop', () => {
    // 20 units / zoom 2 / 1000 px = 0.01 units per px; (420 + 20) / 2 px = 220 px.
    focusOffset(base, out);
    expect(out.right).toBeCloseTo(2.2);
    expect(out.up).toBe(0);
  });

  it('never assumes a panel wider than the canvas', () => {
    focusOffset({ ...base, width: 400, frustumWidth: 8 }, out);
    // 8 / 2 / 400 = 0.01; panel limited to 400 - 40 = 360 px; (360 + 20) / 2 = 190 px.
    expect(out.right).toBeCloseTo(1.9);
  });

  it('moves the target down by half the sheet on phones', () => {
    focusOffset({ ...base, phone: true }, out);
    expect(out.right).toBe(0);
    expect(out.up).toBeCloseTo(-2);
  });

  it('caps the sheet at the canvas height', () => {
    focusOffset({ ...base, phone: true, sheetHeight: 5000 }, out);
    expect(out.up).toBeCloseTo(-4);
  });

  it('returns no offset for an empty canvas', () => {
    focusOffset({ ...base, width: 0 }, out);
    expect(out).toEqual({ right: 0, up: 0 });
  });

  it('writes into and returns the same object', () => {
    expect(focusOffset(base, out)).toBe(out);
  });
});

describe('easeFactor', () => {
  it('jumps with reduced motion', () => {
    expect(easeFactor(0.016, 5, true)).toBe(1);
  });

  it('covers part of the way each frame, more for longer frames', () => {
    const short = easeFactor(0.016, 5, false);
    const long = easeFactor(0.05, 5, false);
    expect(short).toBeGreaterThan(0);
    expect(short).toBeLessThan(long);
    expect(long).toBeLessThan(1);
  });

  it('does not move on a zero or negative frame', () => {
    expect(easeFactor(0, 5, false)).toBe(0);
    expect(easeFactor(-1, 5, false)).toBe(0);
  });
});
