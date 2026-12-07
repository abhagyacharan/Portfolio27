'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector2, Vector3, type OrthographicCamera } from 'three';
import {
  CAMERA,
  cameraOffset,
  easeFactor,
  focusOffset,
  frustum,
  type FocusOffsetInput,
} from '@/lib/room/camera';
import { ROOM_LAYOUT, isPhoneWidth } from '@/lib/room/layout';
import { ROOM_OBJECTS } from './registry';
import { roomRuntime } from './runtime';
import { useRoomStore } from './store';
import { useReducedMotion } from './useReducedMotion';

// Module-level scratch values: the frame loop allocates nothing.
const HOME = new Vector3(...CAMERA.home);
const target = new Vector3();
const goal = new Vector3();
const right = new Vector3();
const up = new Vector3();
const parallax = new Vector2();
const parallaxGoal = new Vector2();
const offsetOut: [number, number, number] = [0, 0, 0];
const shift = { right: 0, up: 0 };
/** Reused input for focusOffset (filled in each frame; no allocation per frame). */
const focusInput: FocusOffsetInput = {
  width: 0,
  height: 0,
  frustumWidth: 0,
  zoom: 1,
  phone: false,
  panelWidth: 0,
  panelGap: 0,
  sheetHeight: 0,
};

/**
 * The prototype's isometric orthographic camera: frames the whole room for any aspect ratio,
 * eases in on load, eases to the open object (left of the panel on desktop, above the sheet on
 * phones) and back, and sways a little with the mouse. With reduced motion it jumps and stays
 * still.
 */
export function CameraRig() {
  // Three objects are read through get() / the frame state: they are mutated, not React state.
  const get = useThree((state) => state.get);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const reduced = useReducedMotion();
  const zoom = useRef(reduced ? 1 : CAMERA.loadZoom);
  const phone = useRef(false);

  // Start from home on every mount.
  useLayoutEffect(() => {
    target.copy(HOME);
    parallax.set(0, 0);
    parallaxGoal.set(0, 0);
  }, []);

  useLayoutEffect(() => {
    const { camera: cam, invalidate } = get();
    const camera = cam as OrthographicCamera;
    const f = frustum(width / Math.max(height, 1));
    camera.left = f.left;
    camera.right = f.right;
    camera.top = f.top;
    camera.bottom = f.bottom;
    camera.near = CAMERA.near;
    camera.far = CAMERA.far;
    camera.updateProjectionMatrix();
    phone.current = isPhoneWidth(window.innerWidth);
    invalidate();
  }, [get, width, height]);

  // Mouse parallax (mouse only; never touch or pen, never with reduced motion).
  useEffect(() => {
    if (reduced) {
      parallaxGoal.set(0, 0);
      return;
    }
    const element = get().gl.domElement;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const rect = element.getBoundingClientRect();
      parallaxGoal.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
    };
    const onLeave = () => parallaxGoal.set(0, 0);
    element.addEventListener('pointermove', onMove);
    element.addEventListener('pointerleave', onLeave);
    return () => {
      element.removeEventListener('pointermove', onMove);
      element.removeEventListener('pointerleave', onLeave);
    };
  }, [get, reduced]);

  useFrame((state, rawDelta) => {
    const camera = state.camera as OrthographicCamera;
    const delta = Math.min(rawDelta, 0.05);
    const k = easeFactor(delta, 5, reduced);
    const { active } = useRoomStore.getState();
    let zoomGoal = 1;

    if (active) {
      const entry = ROOM_OBJECTS[active];
      zoomGoal = phone.current ? entry.focusZoom.phone : entry.focusZoom.desktop;
      const focus = roomRuntime.focus[active] ?? entry.focus;
      focusInput.width = state.size.width;
      focusInput.height = state.size.height;
      focusInput.frustumWidth = camera.right - camera.left;
      focusInput.zoom = zoomGoal;
      focusInput.phone = phone.current;
      // The real panel once it is measured; the layout sizes until then.
      focusInput.panelWidth = roomRuntime.panel.width || ROOM_LAYOUT.panelWidth;
      focusInput.panelGap = ROOM_LAYOUT.panelGap;
      focusInput.sheetHeight =
        roomRuntime.panel.height || state.size.height * ROOM_LAYOUT.sheetRatio;
      focusOffset(focusInput, shift);
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      up.setFromMatrixColumn(camera.matrixWorld, 1);
      goal.set(focus[0], focus[1], focus[2]);
      goal.addScaledVector(right, shift.right).addScaledVector(up, shift.up);
    } else {
      goal.copy(HOME);
    }

    target.lerp(goal, k);
    zoom.current += (zoomGoal - zoom.current) * k;
    if (Math.abs(zoomGoal - zoom.current) < 1e-4) zoom.current = zoomGoal;
    parallax.lerp(parallaxGoal, reduced ? 1 : easeFactor(delta, 3, false));

    cameraOffset(
      CAMERA.theta + parallax.x * CAMERA.parallaxTheta,
      CAMERA.phi - parallax.y * CAMERA.parallaxPhi,
      CAMERA.distance,
      offsetOut,
    );
    camera.position.set(target.x + offsetOut[0], target.y + offsetOut[1], target.z + offsetOut[2]);
    camera.lookAt(target);
    camera.zoom = zoom.current;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  });

  return null;
}
