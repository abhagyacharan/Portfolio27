import { describe, expect, it } from 'vitest';
import { ROOM_OBJECT_IDS } from '@/lib/room/ids';
import { DECOR, ROOM_OBJECTS, ROOM_OBJECT_LIST } from './registry';

describe('room registry', () => {
  it('lists every object once, in Tab order', () => {
    expect(ROOM_OBJECT_LIST.map((o) => o.id)).toEqual([...ROOM_OBJECT_IDS]);
    for (const id of ROOM_OBJECT_IDS) {
      expect(ROOM_OBJECTS[id].id).toBe(id);
      expect(ROOM_OBJECTS[id].panel).toBe(id);
      expect(ROOM_OBJECTS[id].copyKey).toBe(id);
    }
  });

  it('keeps anchors, focus points and positions inside the room', () => {
    for (const object of ROOM_OBJECT_LIST) {
      for (const point of [object.position, object.anchor, object.focus]) {
        expect(Math.abs(point[0])).toBeLessThanOrEqual(5);
        expect(point[1]).toBeGreaterThanOrEqual(0);
        expect(point[1]).toBeLessThanOrEqual(6);
        expect(Math.abs(point[2])).toBeLessThanOrEqual(5);
      }
    }
    expect(Math.abs(DECOR.helmet[0])).toBeLessThanOrEqual(5);
  });

  it('places the still hotspots on the image', () => {
    for (const object of ROOM_OBJECT_LIST) {
      expect(object.still.x).toBeGreaterThan(0);
      expect(object.still.x).toBeLessThan(100);
      expect(object.still.y).toBeGreaterThan(0);
      expect(object.still.y).toBeLessThan(100);
    }
  });

  it('orders the hotspots left to right on the still', () => {
    const xs = ROOM_OBJECT_LIST.map((o) => o.still.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
  });

  it('zooms in when an object opens', () => {
    for (const object of ROOM_OBJECT_LIST) {
      expect(object.focusZoom.desktop).toBeGreaterThan(1);
      expect(object.focusZoom.phone).toBeGreaterThan(1);
    }
  });
});
