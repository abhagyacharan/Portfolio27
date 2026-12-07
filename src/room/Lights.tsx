'use client';

import { useLayoutEffect, useRef } from 'react';
import type { DirectionalLight } from 'three';

/**
 * The prototype's lighting: a blue-sky hemisphere, the moonlit "sun" through the window (the only
 * shadow-casting light), a blue fill from the front, the warm desk lamp, the monitor glow and the
 * teal neon. Phase 3 drives these from the time of day.
 */
export function Lights() {
  const sun = useRef<DirectionalLight>(null);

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

  return (
    <>
      <hemisphereLight args={['#a9c4ff', '#141a26', 1.5]} />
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
      <directionalLight color="#5a74ff" intensity={0.7} position={[8, 6, 9]} />
      <pointLight
        color="#ffb36b"
        intensity={9}
        distance={7}
        decay={1.6}
        position={[0.25, 2.3, -4.3]}
      />
      <pointLight
        color="#5aa8ff"
        intensity={5}
        distance={4.5}
        decay={2}
        position={[1.2, 2.5, -3.5]}
      />
      <pointLight
        color="#2ee6c5"
        intensity={3}
        distance={3.5}
        decay={2}
        position={[1.2, 4.6, -4.5]}
      />
    </>
  );
}
