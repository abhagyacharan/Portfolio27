'use client';

import { useFrame, type RootState } from '@react-three/fiber';
import { useReducedMotion } from './useReducedMotion';

/**
 * A frame callback for ambient life (record spin, RGB cycle, neon flicker, dust). It does not run
 * with reduced motion, so the object holds its resting pose: set that pose in JSX or a ref, and
 * only animate here. `delta` is clamped so a resumed tab doesn't jump.
 *
 * Don't allocate inside the callback: reuse module- or ref-level vectors and colours.
 */
export function useAmbientFrame(callback: (state: RootState, delta: number) => void): void {
  const reduced = useReducedMotion();
  useFrame((state, delta) => {
    if (reduced) return;
    callback(state, Math.min(delta, 0.05));
  });
}
