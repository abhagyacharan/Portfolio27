'use client';

import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { NeutralToneMapping } from 'three';
import { CAMERA } from '@/lib/room/camera';
import { CameraRig } from './CameraRig';
import { HotspotProjector } from './HotspotProjector';
import { Lights } from './Lights';
import { Room } from './Room';
import { roomRuntime } from './runtime';
import { useRoomStore } from './store';
import { useReducedMotion } from './useReducedMotion';

/** Calls `onReady` once the first frame has been drawn. */
function FirstFrame({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(() => onReady());
  });
  return null;
}

/**
 * With on-demand rendering (reduced motion), draws a frame whenever the room state changes or
 * rendering resumes. Harmless with the continuous loop.
 */
function Invalidator({ running }: { running: boolean }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const unsubscribe = useRoomStore.subscribe(() => invalidate());
    roomRuntime.invalidate = () => invalidate();
    return () => {
      unsubscribe();
      roomRuntime.invalidate = null;
    };
  }, [invalidate]);
  useEffect(() => {
    if (running) invalidate();
  }, [running, invalidate]);
  return null;
}

export type RoomCanvasProps = {
  /** False pauses rendering (room scrolled off screen or the tab hidden). */
  running: boolean;
  /** Called once the first frame is on screen. */
  onReady: () => void;
  /** Called if the browser drops the WebGL context; the room falls back to the still. */
  onLost: () => void;
};

/**
 * The WebGL canvas. Loaded with next/dynamic (ssr: false) by LiveRoom only when WebGL works, so
 * three.js never reaches pages without the room. Renders continuously while visible, on demand
 * with reduced motion, and not at all when paused.
 */
export default function RoomCanvas({ running, onReady, onLost }: RoomCanvasProps) {
  const reduced = useReducedMotion();
  const frameloop = !running ? 'never' : reduced ? 'demand' : 'always';

  return (
    <Canvas
      orthographic
      camera={{ manual: true, near: CAMERA.near, far: CAMERA.far }}
      shadows="percentage"
      dpr={[1, 2]}
      // Size from offsetWidth/Height, which ignore transforms: the room stage scales the whole
      // room down while it zooms out, and the drawing buffer must not shrink (and reallocate) then.
      resize={{ offsetSize: true }}
      gl={{ antialias: true, alpha: true }}
      frameloop={frameloop}
      onCreated={({ gl }) => {
        // Neutral keeps the Signal palette's paper, ink and blue true (ACES greys and shifts them).
        gl.toneMapping = NeutralToneMapping;
        gl.toneMappingExposure = 1;
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener('webglcontextlost', onLost, { once: true });
      }}
      onPointerMissed={() => useRoomStore.getState().close()}
      style={{ position: 'absolute', inset: 0, touchAction: 'manipulation' }}
    >
      <CameraRig />
      <Lights />
      <Room />
      <HotspotProjector />
      <FirstFrame onReady={onReady} />
      <Invalidator running={running} />
    </Canvas>
  );
}
