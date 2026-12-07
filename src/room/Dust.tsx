'use client';

import { AdditiveBlending, BufferAttribute, BufferGeometry, PointsMaterial } from 'three';
import { useAmbientFrame } from './ambient';
import { COLORS } from './materials';
import { lazy, rand } from './textures';

const COUNT = 140;

function createDust() {
  const positions = new Float32Array(COUNT * 3);
  const seeds = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = rand(-4.6, 1.5);
    positions[i * 3 + 1] = rand(0.4, 5.2);
    positions[i * 3 + 2] = rand(-3.2, 1.6);
    seeds[i] = rand(0, 100);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  const material = new PointsMaterial({
    color: COLORS.tealSoft,
    size: 2.2,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  return { geometry, material, positions, seeds };
}

/** One dust cloud for the page's lifetime (the room mounts once at a time); never disposed. */
const getDust = lazy(createDust);

/** Dust drifting in the window light. Holds still with reduced motion. */
export function Dust() {
  const dust = getDust();

  useAmbientFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    // Drift tuned at 60 fps; scaled by delta so faster screens don't drift further.
    const step = delta * 60;
    const { positions, seeds } = getDust();
    for (let i = 0; i < COUNT; i++) {
      const s = seeds[i];
      positions[i * 3] += Math.sin(t * 0.25 + s) * 0.0016 * step;
      positions[i * 3 + 1] += Math.cos(t * 0.2 + s * 1.3) * 0.0012 * step;
    }
    (getDust().geometry.getAttribute('position') as BufferAttribute).needsUpdate = true;
  });

  return <points geometry={dust.geometry} material={dust.material} frustumCulled={false} />;
}
