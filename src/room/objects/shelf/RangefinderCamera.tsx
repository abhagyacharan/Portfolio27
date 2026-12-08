'use client';

import { cylinderGeometry, torusGeometry } from '../../geometries';
import { COLORS, darkMetal, mat } from '../../materials';
import { Cylinder, RoundedBox } from '../../primitives';

/**
 * A retro rangefinder-style compact (in the spirit of a fixed-lens X100; no marks): a wide flat
 * body with a silver top plate and base, black leatherette between, a short fixed lens with a
 * silver ring, the viewfinder window offset to one side, two dials and a shutter button on top.
 * Local origin on the ground under the middle of the body; the lens points to +x and the dials
 * sit on the +z end (the right hand's side).
 */

/** Width (z), depth (x) and the heights of the base plate, leatherette band and top plate. */
const W = 0.36;
const D = 0.11;
const BASE = 0.03;
const BAND = 0.13;
const TOP = 0.055;
const H = BASE + BAND + TOP;
/** Centre of the lens on the front face. */
const LENS_Y = BASE + BAND * 0.55;
const LENS_Z = -0.035;
const HALF_PI = Math.PI / 2;

export function RangefinderCamera() {
  const silver = mat(COLORS.paperSunk, { roughness: 0.3, metalness: 0.45 });
  const leather = mat(COLORS.ink, { roughness: 0.92 });
  const barrel = mat(COLORS.inkSoft, { roughness: 0.55 });
  const glass = mat(COLORS.fieldDeep, { roughness: 0.08, metalness: 0.5 });
  const finder = mat(COLORS.inkSoft, { roughness: 0.12, metalness: 0.3 });
  return (
    <group>
      {/* body: silver base plate, leatherette band, silver top plate */}
      <RoundedBox size={[D, BASE, W]} radius={0.012} material={silver} castShadow={false} />
      <RoundedBox
        size={[D - 0.006, BAND + 0.004, W - 0.006]}
        at={[0, BASE - 0.002, 0]}
        radius={0.008}
        material={leather}
      />
      <RoundedBox
        size={[D, TOP, W]}
        at={[0, BASE + BAND, 0]}
        radius={0.014}
        material={silver}
        castShadow={false}
      />
      {/* a small grip on the front, by the right hand */}
      <RoundedBox
        size={[0.014, BAND - 0.03, 0.03]}
        at={[D / 2 - 0.002, BASE + 0.015, 0.135]}
        radius={0.006}
        material={leather}
        castShadow={false}
      />
      {/* viewfinder window, offset to the dial side, and the small window beside it */}
      <RoundedBox
        size={[0.008, 0.03, 0.058]}
        at={[D / 2, BASE + BAND + 0.012, 0.11]}
        radius={0.003}
        material={finder}
        castShadow={false}
      />
      <RoundedBox
        size={[0.008, 0.016, 0.018]}
        at={[D / 2, BASE + BAND + 0.019, 0.04]}
        radius={0.003}
        material={finder}
        castShadow={false}
      />
      {/* top: shutter-speed dial with the shutter button, exposure dial at the end, hot shoe */}
      <Cylinder
        top={0.032}
        bottom={0.032}
        height={0.024}
        segments={22}
        at={[-0.008, H, 0.075]}
        material={silver}
        castShadow={false}
      />
      <Cylinder
        top={0.01}
        bottom={0.011}
        height={0.014}
        segments={14}
        at={[-0.008, H + 0.024, 0.075]}
        material={silver}
        castShadow={false}
      />
      <Cylinder
        top={0.025}
        bottom={0.025}
        height={0.02}
        segments={20}
        at={[-0.016, H, 0.14]}
        material={silver}
        castShadow={false}
      />
      <RoundedBox
        size={[0.05, 0.008, 0.062]}
        at={[-0.004, H, -0.03]}
        radius={0.003}
        material={darkMetal()}
        castShadow={false}
      />
      {/* strap lugs */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          geometry={cylinderGeometry(0.008, 0.008, 0.014, 10)}
          material={silver}
          position={[0, BASE + BAND + 0.02, side * (W / 2 + 0.005)]}
          rotation={[HALF_PI, 0, 0]}
        />
      ))}
      {/* the fixed lens along +x: mount ring, dark barrel with an aperture ring, silver front
          ring round the glass */}
      <group position={[D / 2 - 0.004, LENS_Y, LENS_Z]} rotation={[0, 0, -HALF_PI]}>
        <Cylinder
          top={0.064}
          bottom={0.064}
          height={0.012}
          segments={28}
          material={silver}
          castShadow={false}
        />
        <Cylinder top={0.056} bottom={0.058} height={0.064} at={[0, 0.012, 0]} material={barrel} />
        <Cylinder
          top={0.06}
          bottom={0.06}
          height={0.018}
          segments={20}
          at={[0, 0.026, 0]}
          material={mat(COLORS.ink, { roughness: 0.7, flatShading: true })}
          castShadow={false}
        />
        <mesh
          geometry={torusGeometry(0.05, 0.007, 8, 32)}
          material={silver}
          position={[0, 0.074, 0]}
          rotation={[HALF_PI, 0, 0]}
        />
        <mesh
          geometry={cylinderGeometry(0.044, 0.044, 0.004, 28)}
          material={glass}
          position={[0, 0.076, 0]}
        />
      </group>
    </group>
  );
}
