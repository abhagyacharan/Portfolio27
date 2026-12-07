'use client';

import { useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import { HOVER_LIFT } from './Interactive';
import { ROOM_LAYOUT, isPhoneWidth } from '@/lib/room/layout';
import { labelSide } from '@/lib/room/still';
import { ROOM_OBJECT_IDS, ROOM_OBJECTS } from './registry';
import { roomRuntime } from './runtime';

const point = new Vector3();
/** Last written position per hotspot (x, y), so unchanged ones skip the DOM write. */
const last = new Float64Array(ROOM_OBJECT_IDS.length * 2);
/** The element each position was written to (a remounted button needs a fresh write). */
const written: (HTMLElement | null)[] = ROOM_OBJECT_IDS.map(() => null);

/** True when a canvas point is covered by the open panel (side panel or bottom sheet). */
function underPanel(x: number, y: number, size: { width: number; height: number }): boolean {
  const { width, height } = roomRuntime.panel;
  if (width === 0 && height === 0) return false;
  if (isPhoneWidth(window.innerWidth)) return y > size.height - height - ROOM_LAYOUT.panelGap;
  return x > size.width - width - ROOM_LAYOUT.panelGap * 2;
}

/**
 * Moves each hotspot button (HTML, outside the canvas) onto its object's anchor every frame by
 * writing a transform through the element; no React state per frame. Runs after the camera rig
 * and the objects, so it uses this frame's camera and hover lift.
 */
export function HotspotProjector() {
  useLayoutEffect(() => {
    last.fill(Number.NaN);
    written.fill(null);
  }, []);

  useFrame(({ camera, size }) => {
    for (let i = 0; i < ROOM_OBJECT_IDS.length; i++) {
      const id = ROOM_OBJECT_IDS[i];
      const element = roomRuntime.hotspots[id];
      if (!element) continue;
      const anchor = ROOM_OBJECTS[id].anchor;
      point
        .set(anchor[0], anchor[1] + roomRuntime.lift[id] * HOVER_LIFT, anchor[2])
        .project(camera);
      const x = Math.round((point.x * 0.5 + 0.5) * size.width * 10) / 10;
      const y = Math.round((-point.y * 0.5 + 0.5) * size.height * 10) / 10;
      // Off the canvas or under the open panel: hidden, and out of the Tab order with it.
      const hidden = x < 0 || y < 0 || x > size.width || y > size.height || underPanel(x, y, size);
      if (element.style.visibility !== (hidden ? 'hidden' : '')) {
        element.style.visibility = hidden ? 'hidden' : '';
      }
      if (written[i] === element && x === last[i * 2] && y === last[i * 2 + 1]) continue;
      written[i] = element;
      last[i * 2] = x;
      last[i * 2 + 1] = y;
      element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      const side = labelSide(x, size.width);
      if (element.dataset.side !== side) element.dataset.side = side;
    }
  });

  return null;
}
