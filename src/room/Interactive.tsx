'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Box3, Color, Vector3, type Group, type Material, type Mesh, type Object3D } from 'three';
import { easeFactor } from '@/lib/room/camera';
import type { RoomObjectId } from '@/lib/room/ids';
import { ACCENT } from './materials';
import { ROOM_OBJECTS } from './registry';
import { roomRuntime } from './runtime';
import { useRoomStore } from './store';
import { useReducedMotion } from './useReducedMotion';

/** How far an object lifts on hover (world units), as in the prototype. */
export const HOVER_LIFT = 0.06;
const LIFT = HOVER_LIFT;
/** Teal tint strength when hovered, and when open. */
const TINT_HOVER = 0.12;
const TINT_ACTIVE = 0.06;

type Tint = { material: Material & { emissive: Color }; base: Color };

const box = new Box3();
const centre = new Vector3();

function isInside(object: Object3D | null, group: Object3D | null): boolean {
  for (let node = object; node && group; node = node.parent) if (node === group) return true;
  return false;
}

function hasEmissive(material: Material): material is Material & { emissive: Color } {
  return (material as Material & { emissive?: unknown }).emissive instanceof Color;
}

/**
 * A clickable object: places its children at the registry position, lifts and tints them on
 * hover (and while open), shows a pointer cursor, opens the object's panel on click and records
 * the centre of the geometry as the camera focus point. Wrap each clickable object once (Room.tsx
 * does this); children render in local coordinates.
 *
 * The tint needs private materials, so on first hover the group swaps each shared material for
 * one copy per group (meshes that shared a material share the copy). Materials marked with
 * `keepEmissive()` or without an emissive colour are left alone.
 */
export function Interactive({ id, children }: { id: RoomObjectId; children: ReactNode }) {
  const lifted = useRef<Group>(null);
  const tints = useRef<Tint[]>([]);
  const copies = useRef(new Map<Material, Material>());
  const level = useRef(0);
  const lastTint = useRef(0);
  const get = useThree((state) => state.get);
  const reduced = useReducedMotion();
  const entry = ROOM_OBJECTS[id];

  const measure = useCallback(() => {
    const group = lifted.current;
    if (!group) return;
    group.updateWorldMatrix(true, true);
    box.setFromObject(group);
    if (box.isEmpty()) return;
    box.getCenter(centre);
    // Measure without the hover lift.
    roomRuntime.focus[id] = [centre.x, centre.y - level.current * LIFT, centre.z];
  }, [id]);

  const claimMaterials = useCallback(() => {
    const group = lifted.current;
    if (!group) return;
    const owned = copies.current;
    const swap = (material: Material): Material => {
      if (material.userData.tintOwner === id) return material;
      if (!hasEmissive(material) || material.userData.keepEmissive) return material;
      let copy = owned.get(material);
      if (!copy) {
        copy = material.clone();
        copy.userData.tintOwner = id;
        owned.set(material, copy);
        if (hasEmissive(copy)) tints.current.push({ material: copy, base: copy.emissive.clone() });
      }
      return copy;
    };
    group.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh) return;
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(swap) : swap(mesh.material);
    });
  }, [id]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  // Claim materials whenever this object starts being hovered or opened (outside the frame
  // loop), which also picks up meshes that mounted late.
  useEffect(() => {
    return useRoomStore.subscribe((state, previous) => {
      const on = state.hovered === id || state.active === id;
      const wasOn = previous.hovered === id || previous.active === id;
      if (on && !wasOn) {
        claimMaterials();
        if (level.current === 0) measure();
      }
    });
  }, [id, claimMaterials, measure]);

  useEffect(() => {
    const ownedCopies = copies.current;
    return () => {
      for (const copy of ownedCopies.values()) copy.dispose();
      ownedCopies.clear();
      tints.current = [];
      roomRuntime.lift[id] = 0;
      delete roomRuntime.focus[id];
    };
  }, [id]);

  useFrame((_, delta) => {
    const group = lifted.current;
    if (!group) return;
    const { hovered, active } = useRoomStore.getState();
    const want = hovered === id || active === id ? 1 : 0;
    let next =
      level.current + (want - level.current) * easeFactor(Math.min(delta, 0.05), 10, reduced);
    if (Math.abs(want - next) < 0.001) next = want;
    const tint = next * (active === id ? TINT_ACTIVE : TINT_HOVER);
    if (next === level.current && tint === lastTint.current) return;
    level.current = next;
    lastTint.current = tint;
    group.position.y = next * LIFT;
    roomRuntime.lift[id] = next;
    for (const { material, base } of tints.current) material.emissive.copy(base).lerp(ACCENT, tint);
  });

  const isPointer = (event: ThreeEvent<PointerEvent>) => event.pointerType !== 'touch';

  return (
    <group position={entry.position}>
      <group
        ref={lifted}
        onPointerOver={(event) => {
          event.stopPropagation();
          if (!isPointer(event)) return;
          useRoomStore.getState().hover(id);
          get().gl.domElement.style.cursor = 'pointer';
        }}
        onPointerOut={(event) => {
          event.stopPropagation();
          // R3F sends out/over pairs when the pointer moves between meshes of this group; only a
          // pointer that left every mesh of the group counts.
          if (event.intersections.some((hit) => isInside(hit.object, lifted.current))) return;
          if (useRoomStore.getState().hovered !== id) return;
          useRoomStore.getState().hover(null);
          get().gl.domElement.style.cursor = '';
        }}
        onClick={(event) => {
          event.stopPropagation();
          measure();
          useRoomStore.getState().open(id, roomRuntime.hotspots[id] ?? null);
        }}
      >
        {children}
      </group>
    </group>
  );
}
