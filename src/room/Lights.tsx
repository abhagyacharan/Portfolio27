'use client';

import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, type DirectionalLight, type HemisphereLight, type PointLight } from 'three';
import {
  PRESETS,
  copyLook,
  hyderabadClock,
  resolveLook,
  type LookPreset,
} from '@/lib/room/time-of-day';
import { useRoomStore, type RoomState } from './store';
import { useReducedMotion } from './useReducedMotion';

/** How fast the lights ease to a new look (per second; about a second to settle). */
const EASE_RATE = 3.5;
/** Close enough to the target to snap and stop. */
const EPSILON = 0.002;

// Scratch colour for the frame callback (frame callbacks run one at a time).
const scratch = new Color();

/** Moves `value` a fraction `k` of the way to `target`, snapping when it is close. */
function approach(value: number, target: number, k: number, epsilon = EPSILON): number {
  const next = value + (target - value) * k;
  return Math.abs(target - next) < epsilon ? target : next;
}

/** Eases a colour towards an sRGB hex; returns true while it is still moving. */
function approachColor(color: Color, hex: number, k: number): boolean {
  scratch.setHex(hex);
  color.r = approach(color.r, scratch.r, k);
  color.g = approach(color.g, scratch.g, k);
  color.b = approach(color.b, scratch.b, k);
  return !color.equals(scratch);
}

/**
 * The room's lights: a hemisphere, the light through the window (the only shadow-casting light), a
 * fill from the front, the warm desk lamp, the monitor glow and the teal neon. The JSX holds the
 * prototype's night; the look for the time in Hyderabad (or the visitor's pick) is eased in each
 * frame through refs, and the callback does nothing once the lights have settled. With reduced
 * motion the look snaps in one frame.
 */
export function Lights() {
  const hemi = useRef<HemisphereLight>(null);
  const sun = useRef<DirectionalLight>(null);
  const fill = useRef<DirectionalLight>(null);
  const lamp = useRef<PointLight>(null);
  const monitor = useRef<PointLight>(null);
  const neon = useRef<PointLight>(null);

  const target = useRef<LookPreset>(copyLook(PRESETS.night));
  const settled = useRef(true);
  // The first look applies at once (the canvas is still fading in over the still).
  const snap = useRef(true);
  const reduced = useReducedMotion();
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    const light = sun.current;
    if (!light) return;
    light.target.position.set(1, 0, -0.5);
    light.target.updateMatrixWorld();
    const cam = light.shadow.camera;
    cam.left = -9;
    cam.right = 9;
    cam.top = 9;
    cam.bottom = -9;
    cam.near = 1;
    cam.far = 30;
    cam.updateProjectionMatrix();
  }, []);

  // Work out the target look when the override or the clock changes (never per frame).
  useLayoutEffect(() => {
    const update = (state: RoomState) => {
      const minutes = state.clock ?? hyderabadClock(new Date()).minutesOfDay;
      resolveLook(state.look, minutes, target.current);
      settled.current = false;
      invalidate();
    };
    update(useRoomStore.getState());
    return useRoomStore.subscribe((state, previous) => {
      if (state.look !== previous.look || state.clock !== previous.clock) update(state);
    });
  }, [invalidate]);

  useFrame((state, delta) => {
    if (settled.current) return;
    const h = hemi.current;
    const s = sun.current;
    const f = fill.current;
    const l = lamp.current;
    const m = monitor.current;
    const n = neon.current;
    if (!h || !s || !f || !l || !m || !n) return;

    const t = target.current;
    const k = reduced || snap.current ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * EASE_RATE);
    snap.current = false;

    let moving = approachColor(h.color, t.hemiSky, k);
    moving = approachColor(h.groundColor, t.hemiGround, k) || moving;
    moving = approachColor(s.color, t.windowColor, k) || moving;
    moving = approachColor(f.color, t.fillColor, k) || moving;

    h.intensity = approach(h.intensity, t.hemiIntensity, k);
    s.intensity = approach(s.intensity, t.windowIntensity, k);
    f.intensity = approach(f.intensity, t.fillIntensity, k);
    l.intensity = approach(l.intensity, t.lamp, k);
    m.intensity = approach(m.intensity, t.monitor, k);
    n.intensity = approach(n.intensity, t.neon, k);
    s.position.set(
      approach(s.position.x, t.windowX, k),
      approach(s.position.y, t.windowY, k),
      approach(s.position.z, t.windowZ, k),
    );

    moving =
      moving ||
      h.intensity !== t.hemiIntensity ||
      s.intensity !== t.windowIntensity ||
      f.intensity !== t.fillIntensity ||
      l.intensity !== t.lamp ||
      m.intensity !== t.monitor ||
      n.intensity !== t.neon ||
      s.position.x !== t.windowX ||
      s.position.y !== t.windowY ||
      s.position.z !== t.windowZ;

    if (moving) state.invalidate();
    else settled.current = true;
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={['#a9c4ff', '#141a26', 1.5]} />
      <directionalLight
        ref={sun}
        color="#86ecff"
        intensity={3.2}
        position={[-9, 7.5, -1.2]}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={3}
      />
      <directionalLight ref={fill} color="#5a74ff" intensity={0.7} position={[8, 6, 9]} />
      <pointLight
        ref={lamp}
        color="#ffb36b"
        intensity={9}
        distance={7}
        decay={1.6}
        position={[0.25, 2.3, -4.3]}
      />
      <pointLight
        ref={monitor}
        color="#5aa8ff"
        intensity={5}
        distance={4.5}
        decay={2}
        position={[1.2, 2.5, -3.5]}
      />
      <pointLight
        ref={neon}
        color="#2ee6c5"
        intensity={3}
        distance={3.5}
        decay={2}
        position={[1.2, 4.6, -4.5]}
      />
    </>
  );
}
