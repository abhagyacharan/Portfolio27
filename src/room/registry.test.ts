import { describe, expect, it } from 'vitest';
import { ROOM_OBJECT_IDS } from '@/lib/room/ids';
import { projectToCanvas } from '@/lib/room/camera';
import { DECOR, ROAD, ROOM_HALF, ROOM_OBJECTS, ROOM_OBJECT_LIST } from './registry';

describe('room registry', () => {
  it('lists every object once, in Tab order', () => {
    expect(ROOM_OBJECT_LIST.map((o) => o.id)).toEqual([...ROOM_OBJECT_IDS]);
    for (const id of ROOM_OBJECT_IDS) {
      expect(ROOM_OBJECTS[id].id).toBe(id);
      expect(ROOM_OBJECTS[id].panel).toBe(id);
      expect(ROOM_OBJECTS[id].copyKey).toBe(id);
    }
  });

  it('keeps anchors, focus points and positions in the room or on the road beside it', () => {
    const onRoad = (x: number, z: number) =>
      x >= ROAD.plinth.x0 && x <= ROAD.plinth.x1 && z >= ROAD.plinth.z0 && z <= ROAD.plinth.z1;
    for (const object of ROOM_OBJECT_LIST) {
      for (const point of [object.position, object.anchor, object.focus]) {
        const inRoom = Math.abs(point[0]) <= ROOM_HALF && Math.abs(point[2]) <= ROOM_HALF;
        expect(inRoom || onRoad(point[0], point[2])).toBe(true);
        expect(point[1]).toBeGreaterThanOrEqual(ROAD.surface);
        expect(point[1]).toBeLessThanOrEqual(6);
      }
    }
    expect(Math.abs(DECOR.wallMap[0])).toBeLessThanOrEqual(ROOM_HALF);
  });

  it('runs the road from the left wall to the right edge of the floor, no further', () => {
    expect(ROAD.plinth.x0).toBeCloseTo(-ROOM_HALF - 0.16);
    expect(ROAD.plinth.x1).toBe(ROOM_HALF);
    expect(ROAD.plinth.z0).toBe(ROOM_HALF);
  });

  it('puts the motorcycle on the road, in the lane', () => {
    const [x, y, z] = ROOM_OBJECTS.bike.position;
    expect(z).toBeGreaterThan(ROAD.lane.z0);
    expect(z).toBeLessThan(ROAD.lane.z1);
    expect(y).toBe(ROAD.surface);
    expect(x).toBeGreaterThan(ROAD.plinth.x0);
    expect(x).toBeLessThan(ROAD.plinth.x1);
    // The bike is 3.1 long (x -1.55..1.55): all of it is on the road.
    expect(x - 1.55).toBeGreaterThanOrEqual(ROAD.plinth.x0);
    expect(x + 1.55).toBeLessThanOrEqual(ROAD.plinth.x1);
  });

  it('places each still hotspot where its anchor projects on the 1600×1000 still', () => {
    for (const object of ROOM_OBJECT_LIST) {
      const p = projectToCanvas(object.anchor, 1.6);
      expect(Math.abs(p.x - object.still.x)).toBeLessThan(1);
      expect(Math.abs(p.y - object.still.y)).toBeLessThan(1);
    }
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
