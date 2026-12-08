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
import { COLORS } from './materials';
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
 * The room's lights: a hemisphere, the light through the window (the only shadow-casting light,
 * with a soft, light shadow), a fill from the front, the warm desk lamp and the monitor glow, and
 * the colour behind the room (paper by day, ink at night). The JSX holds the night; the look for
 * the time in Hyderabad (or the visitor's pick) is eased in each frame through refs, and the
 * callback does nothing once the lights have settled. With reduced motion the look snaps in one
 * frame.
 */
export function Lights() {
  const hemi = useRef<HemisphereLight>(null);
  const sun = useRef<DirectionalLight>(null);
  const fill = useRef<DirectionalLight>(null);
  const lamp = useRef<PointLight>(null);
  const monitor = useRef<PointLight>(null);

  const target = useRef<LookPreset>(copyLook(PRESETS.night));
  const settled = useRef(true);
  // The first look applies at once (the canvas is still fading in over the still).
  const snap = useRef(true);
  const reduced = useReducedMotion();
  const invalidate = useThree((state) => state.invalidate);
  const get = useThree((state) => state.get);

  // The backdrop: the scene's background colour, eased with the lights. Set on mount, removed on
  // unmount (the canvas is transparent without it).
  useLayoutEffect(() => {
    const { scene } = get();
    scene.background = new Color(PRESETS.night.backdrop);
    return () => {
      scene.background = null;
    };
  }, [get]);

  useLayoutEffect(() => {
    const light = sun.current;
    if (!light) return;
    light.target.position.set(1.5, 0, 0);
    light.target.updateMatrixWorld();
    const cam = light.shadow.camera;
    // Covers the room and the road beside it.
    cam.left = -11;
    cam.right = 11;
    cam.top = 11;
    cam.bottom = -11;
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
    const backdrop = state.scene.background;
    if (!h || !s || !f || !l || !m || !(backdrop instanceof Color)) return;

    const t = target.current;
    const k = reduced || snap.current ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * EASE_RATE);
    snap.current = false;

    let moving = approachColor(h.color, t.hemiSky, k);
    moving = approachColor(h.groundColor, t.hemiGround, k) || moving;
    moving = approachColor(s.color, t.windowColor, k) || moving;
    moving = approachColor(f.color, t.fillColor, k) || moving;
    moving = approachColor(backdrop, t.backdrop, k) || moving;

    h.intensity = approach(h.intensity, t.hemiIntensity, k);
    s.intensity = approach(s.intensity, t.windowIntensity, k);
    f.intensity = approach(f.intensity, t.fillIntensity, k);
    l.intensity = approach(l.intensity, t.lamp, k);
    m.intensity = approach(m.intensity, t.monitor, k);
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
      s.position.x !== t.windowX ||
      s.position.y !== t.windowY ||
      s.position.z !== t.windowZ;

    if (moving) state.invalidate();
    else settled.current = true;
  });

  // The JSX holds the night look (PRESETS.night); the frame callback eases to the real one.
  const night = PRESETS.night;
  return (
    <>
      <hemisphereLight ref={hemi} args={[night.hemiSky, night.hemiGround, night.hemiIntensity]} />
      <directionalLight
        ref={sun}
        color={night.windowColor}
        intensity={night.windowIntensity}
        position={[night.windowX, night.windowY, night.windowZ]}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={4}
        shadow-intensity={0.8}
      />
      <directionalLight
        ref={fill}
        color={night.fillColor}
        intensity={night.fillIntensity}
        position={[10, 7, 6]}
      />
      {/* In the desk lamp's shade (desk local (-0.95, 2.28, -0.25)). */}
      <pointLight
        ref={lamp}
        color={COLORS.lampGlow}
        intensity={night.lamp}
        distance={6}
        decay={1.8}
        position={[0.05, 2.28, -4.25]}
      />
      {/* In front of the monitors. */}
      <pointLight
        ref={monitor}
        color={COLORS.screenGlow}
        intensity={night.monitor}
        distance={5}
        decay={1.8}
        position={[1.55, 2.4, -3.5]}
      />
    </>
  );
}
