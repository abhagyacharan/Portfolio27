'use client';

import { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import {
  CatmullRomCurve3,
  ExtrudeGeometry,
  LatheGeometry,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type Material,
} from 'three';
import {
  boxGeometry,
  cylinderGeometry,
  mergedGeometry,
  planeGeometry,
  sharedGeometry,
  sphereGeometry,
  torusGeometry,
} from '../geometries';
import { useRoomLive } from '../live';
import { COLORS, darkMetal, mat, metal } from '../materials';
import { Box, Cylinder, RoundedBox, SoftShadow } from '../primitives';
import { canvasTexture, fontFamilyFromVar, lazy, redrawCanvasTexture } from '../textures';
import { Glove } from './Gloves';

/*
 * The motorcycle (opens Moves): a modern-classic roadster (round headlamp, teardrop tank, single
 * flat seat, short upswept exhaust, cast wheels, short fenders, a tubular frame and a finned
 * single-cylinder engine). No logos, text or brand marks. A full-face helmet rests on the seat;
 * a pair of riding gloves (Gloves.tsx) lies on the seat's nose and the tank.
 *
 * Clickable: Room.tsx wraps it in <Interactive id="bike">, so everything is in LOCAL coordinates
 * around the origin on the road surface (registry `bike`): +x is forward (the headlamp), +y up,
 * +z the bike's right side (the exhaust side, towards the camera). Footprint (scaled): x
 * -1.55..1.55, y 0..1.8, z -0.45..0.45.
 */

type Pt = readonly [number, number];

/* --- the profile (side view, x forward, y up; the road is y = 0) --- */

const WHEEL = { radius: 0.345, tyre: 0.075 } as const;
const AXLE_Y = WHEEL.radius + WHEEL.tyre;
const REAR: Pt = [-0.93, AXLE_Y];
const FRONT: Pt = [0.93, AXLE_Y];
/** Steering head: top and bottom of the head tube, on the fork's line. */
const HEAD_TOP: Pt = [0.58, 1.24];
const HEAD_BOTTOM: Pt = [0.66, 1.04];
const PIVOT: Pt = [-0.28, 0.47];
/** The whole bike is drawn at this scale (a diorama: a little under life size next to the room). */
const SCALE = 1.1;
/** Lean on the side stand (towards the bike's left, radians). */
const LEAN = -0.07;

type Rod = { key: string; position: [number, number, number]; angle: number; length: number };

/** A rod between two profile points at depth z, as a y-axis cylinder's placement. */
function rod(key: string, a: Pt, b: Pt, z = 0): Rod {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return {
    key,
    position: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z],
    angle: Math.atan2(dy, dx) - Math.PI / 2,
    length: Math.round(Math.hypot(dx, dy) * 1000) / 1000,
  };
}

/** Both sides of a twin rod (frame rails, fork legs, swingarm). */
const twin = (key: string, a: Pt, b: Pt, z: number) => [
  rod(`${key}:l`, a, b, -z),
  rod(`${key}:r`, a, b, z),
];

/** The tubular frame: backbone, twin down tubes, seat rails and rear uprights. */
const FRAME: readonly Rod[] = [
  rod('backbone', [0.6, 1.14], [-0.22, 1.0]),
  ...twin('down', [0.64, 1.02], [0.44, 0.3], 0.08),
  ...twin('cradle', [0.44, 0.3], [-0.24, 0.3], 0.08),
  ...twin('rail', [-0.2, 1.0], [-0.92, 1.03], 0.1),
  ...twin('upright', [-0.24, 0.3], [-0.2, 1.0], 0.1),
  ...twin('stay', [-0.26, 0.62], [-0.78, 1.02], 0.1),
];

const SWINGARM: readonly Rod[] = twin('swingarm', PIVOT, REAR, 0.12);

/** The fork's line, from the top clamp to the axle; split into the thick upper and the slider. */
const FORK_TOP: Pt = [0.57, 1.27];
const FORK_SPLIT: Pt = [0.78, 0.78];

function Rods({
  rods,
  radius,
  material,
}: {
  rods: readonly Rod[];
  radius: number;
  material: Material;
}) {
  return rods.map(({ key, position, angle, length }) => (
    <mesh
      key={key}
      geometry={cylinderGeometry(radius, radius, length, 10)}
      material={material}
      position={position}
      rotation={[0, 0, angle]}
      castShadow={false}
    />
  ));
}

/* --- shared geometries, built once --- */

/** The teardrop tank: a lathe along +x, fuller at the front, a little narrower than tall. */
const tankGeometry = () =>
  sharedGeometry('moto:tank', () => {
    const profile: [number, number][] = [
      [0, 0],
      [0.1, 0.05],
      [0.16, 0.16],
      [0.195, 0.34],
      [0.2, 0.5],
      [0.185, 0.62],
      [0.15, 0.71],
      [0.09, 0.77],
      [0, 0.8],
    ];
    const lathe = new LatheGeometry(
      profile.map(([r, h]) => new Vector2(r, h)),
      28,
    );
    // Lay it along +x: the lathe's axis is +y.
    lathe.rotateZ(-Math.PI / 2);
    lathe.translate(-0.4, 0, 0);
    return lathe;
  });

/** The side panel under the seat's nose: a rounded trapezoid, extruded across the bike. */
const sidePanelGeometry = () =>
  sharedGeometry('moto:sidepanel', () => {
    const shape = new Shape();
    shape.moveTo(-0.44, 0.99);
    shape.lineTo(-0.12, 0.99);
    shape.lineTo(-0.2, 0.76);
    shape.lineTo(-0.36, 0.8);
    shape.closePath();
    const panel = new ExtrudeGeometry(shape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    panel.translate(0, 0, -0.1);
    return panel;
  });

/** Cast wheel: five double spokes from the hub to the rim, as one mesh. */
const spokesGeometry = () =>
  mergedGeometry('moto:spokes', () =>
    Array.from({ length: 10 }, (_, i) => {
      const angle = (i * Math.PI) / 5 + (i % 2 ? 0.16 : -0.16) * 0.5;
      const mid = 0.17;
      return {
        geometry: boxGeometry(0.22, 0.026, 0.026),
        position: [Math.cos(angle) * mid, Math.sin(angle) * mid, 0] as const,
        rotation: [0, 0, angle] as const,
      };
    }),
  );

/** Cooling fins on the cylinder, as one mesh. */
const finsGeometry = () =>
  mergedGeometry('moto:fins', () =>
    Array.from({ length: 6 }, (_, i) => ({
      geometry: boxGeometry(0.31, 0.016, 0.29),
      position: [0, 0.035 + i * 0.045, 0] as const,
    })),
  );

/** The exhaust header: from the cylinder's port, down and under the engine, up into the can. */
const headerGeometry = () =>
  sharedGeometry('moto:header', () => {
    const curve = new CatmullRomCurve3([
      new Vector3(0.36, 0.74, 0.06),
      new Vector3(0.5, 0.52, 0.12),
      new Vector3(0.42, 0.26, 0.17),
      new Vector3(0.1, 0.2, 0.2),
      new Vector3(-0.22, 0.26, 0.22),
      new Vector3(-0.42, 0.44, 0.23),
    ]);
    return new TubeGeometry(curve, 40, 0.032, 8, false);
  });

/* --- the helmet: matte paper shell, smoked visor in a dark recess, a chin bar --- */

const HELMET_R = 0.17;

/**
 * The visor, a band across the front (+z) of a sphere a touch larger than the shell. A sphere's
 * phi runs round y from -x, so the front is centred on phi = pi / 2.
 */
const visorGeometry = () =>
  sharedGeometry(
    'helmet:visor',
    () =>
      new SphereGeometry(
        HELMET_R * 1.035,
        24,
        8,
        Math.PI / 2 - 1.0,
        2.0,
        Math.PI * 0.3,
        Math.PI * 0.23,
      ),
  );

/** The dark recess around the visor: the same band, a little wider and taller. */
const recessGeometry = () =>
  sharedGeometry(
    'helmet:recess',
    () =>
      new SphereGeometry(
        HELMET_R * 1.02,
        24,
        8,
        Math.PI / 2 - 1.14,
        2.28,
        Math.PI * 0.27,
        Math.PI * 0.29,
      ),
  );

function Helmet() {
  const shell = mat(COLORS.paper, { roughness: 0.6 });
  const visor = mat(COLORS.ink, { roughness: 0.12, metalness: 0.35 });
  const trim = mat(COLORS.inkSoft, { roughness: 0.8 });
  // Sitting on the seat, visor turned towards the camera (local +x and +z).
  return (
    <group position={[-0.5, 1.1 + HELMET_R * 0.92, 0]} rotation={[0, -0.85, 0]}>
      {/* the shell faces +z inside this group */}
      <group rotation={[0.12, Math.PI / 2, 0]}>
        <mesh
          geometry={sphereGeometry(HELMET_R, 28, 20)}
          material={shell}
          scale={[0.94, 0.98, 1.1]}
          castShadow
        />
        <mesh geometry={recessGeometry()} material={trim} scale={[0.94, 0.98, 1.1]} />
        <mesh geometry={visorGeometry()} material={visor} scale={[0.94, 0.98, 1.1]} />
        {/* chin bar: a squashed sphere at the front, under the visor, with a vent */}
        <mesh
          geometry={sphereGeometry(HELMET_R * 0.72, 20, 14)}
          material={shell}
          position={[0, -HELMET_R * 0.5, HELMET_R * 0.42]}
          scale={[1.12, 0.62, 1]}
          castShadow
        />
        <Box
          size={[0.07, 0.016, 0.02]}
          at={[0, -HELMET_R * 0.56, HELMET_R * 1.1]}
          material={trim}
          castShadow={false}
        />
        {/* the neck opening */}
        <Cylinder
          top={HELMET_R * 0.72}
          bottom={HELMET_R * 0.7}
          height={0.03}
          segments={20}
          at={[0, -HELMET_R * 0.86, -HELMET_R * 0.05]}
          material={trim}
          castShadow={false}
        />
      </group>
    </group>
  );
}

const GLOVE_SCALE = 1.3;
const QUARTER_TURN = Math.PI / 2;

/**
 * The pair of gloves: the right one on the seat's nose, its hand hanging over the edge towards
 * the camera; the left one lying along the back of the tank's top, fingers towards the cap,
 * pitched up with the tank.
 */
function RidingGloves() {
  return (
    <>
      <group position={[-0.21, 1.12, 0.13]} rotation={[0, -QUARTER_TURN, 0]} scale={GLOVE_SCALE}>
        <Glove bend={1.1} />
      </group>
      <group position={[0.04, 1.282, -0.04]} rotation={[0, -0.45, 0.2]} scale={GLOVE_SCALE}>
        <Glove left bend={0.25} />
      </group>
    </>
  );
}

/* --- the distance tag (live Strava data): a paper tag on the handlebar --- */

const TAG_W = 0.4;
const TAG_H = 0.15;
const TAG_PX = 384;
const TAG_PY = Math.round((TAG_PX * TAG_H) / TAG_W);

const monoFamily = () => fontFamilyFromVar('--font-jetbrains-mono', 'ui-monospace, monospace');

/** A paper tag: hairline border, the text as large as fits. */
const drawTag =
  (text: string, family: string) => (x: CanvasRenderingContext2D, w: number, h: number) => {
    x.fillStyle = COLORS.paper;
    x.fillRect(0, 0, w, h);
    x.strokeStyle = COLORS.ink;
    x.lineWidth = 3;
    x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = COLORS.ink;
    x.beginPath();
    x.arc(24, h / 2, 6, 0, Math.PI * 2);
    x.fill();
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    let size = 48;
    x.font = `600 ${size}px ${family}`;
    while (size > 16 && x.measureText(text).width > w - 72) {
      size -= 2;
      x.font = `600 ${size}px ${family}`;
    }
    x.fillText(text, w / 2 + 12, h / 2 + 3);
  };

const tagTexture = lazy(() => canvasTexture(TAG_PX, TAG_PY, drawTag('', monoFamily())));

/**
 * The tag tied to the handlebar, showing e.g. "312 km this year". Drawn when the text changes (and
 * once more when the mono font has loaded), never per frame; absent without data.
 */
function DistanceTag({ text }: { text: string }) {
  const invalidate = useThree((state) => state.invalidate);
  const paper = mat('#ffffff', { map: tagTexture(), roughness: 0.85 });
  const cord = mat(COLORS.ink, { roughness: 0.6 });

  useLayoutEffect(() => {
    let cancelled = false;
    const family = monoFamily();
    redrawCanvasTexture(tagTexture(), drawTag(text, family));
    invalidate();
    document.fonts
      .load(`600 48px ${family}`)
      .catch(() => [])
      .then(() => {
        if (cancelled) return;
        redrawCanvasTexture(tagTexture(), drawTag(text, family));
        invalidate();
      });
    return () => {
      cancelled = true;
    };
  }, [text, invalidate]);

  // Hangs from the right end of the bar, facing the camera (between +x and +z).
  return (
    <group position={[0.47, 1.36, 0.3]} rotation={[0, 0.75, 0]}>
      <Box size={[0.008, 0.08, 0.008]} at={[0, -0.08, 0]} material={cord} castShadow={false} />
      <mesh
        geometry={planeGeometry(TAG_W, TAG_H)}
        material={paper}
        position={[0, -0.08 - TAG_H / 2, 0]}
      />
    </group>
  );
}

/* --- parts --- */

function Wheel({ at, disc }: { at: Pt; disc?: boolean }) {
  const rubber = mat(COLORS.ink, { roughness: 0.85 });
  const cast = mat(COLORS.inkSoft, { roughness: 0.45, metalness: 0.3 });
  const lip = metal();
  const hub = darkMetal();
  return (
    <group position={[at[0], at[1], 0]}>
      <mesh
        geometry={torusGeometry(WHEEL.radius, WHEEL.tyre, 12, 40)}
        material={rubber}
        scale={[1, 1, 1.15]}
        castShadow
      />
      <mesh geometry={torusGeometry(WHEEL.radius - 0.065, 0.018, 6, 40)} material={lip} />
      <mesh geometry={spokesGeometry()} material={lip} castShadow={false} />
      <Cylinder
        top={0.065}
        bottom={0.065}
        height={0.13}
        segments={16}
        at={[0, -0.065, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        material={hub}
        castShadow={false}
      />
      {disc ? (
        <>
          {/* brake disc and caliper on the right side */}
          <mesh
            geometry={cylinderGeometry(0.19, 0.19, 0.012, 28)}
            material={lip}
            position={[0, 0, 0.075]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <RoundedBox
            size={[0.1, 0.07, 0.05]}
            at={[-0.12, 0.1, 0.09]}
            rotation={[0, 0, 0.7]}
            radius={0.015}
            material={cast}
            castShadow={false}
          />
        </>
      ) : null}
    </group>
  );
}

/** The finned single-cylinder engine with its crankcase, clutch cover and radiator. */
function Engine() {
  const block = darkMetal();
  const fin = metal();
  const ink = mat(COLORS.ink, { roughness: 0.6 });
  return (
    <group>
      {/* crankcase */}
      <RoundedBox size={[0.58, 0.34, 0.3]} at={[0.08, 0.26, 0]} radius={0.06} material={block} />
      {/* clutch cover on the right */}
      <mesh
        geometry={cylinderGeometry(0.12, 0.12, 0.05, 24)}
        material={fin}
        position={[0.02, 0.43, 0.165]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      {/* cylinder, leaning forward a little, with fins and a head */}
      <group position={[0.2, 0.56, 0]} rotation={[0, 0, -0.2]}>
        <Box size={[0.24, 0.3, 0.22]} at={[0, 0, 0]} material={block} />
        <mesh geometry={finsGeometry()} material={fin} castShadow={false} />
        <RoundedBox size={[0.3, 0.1, 0.26]} at={[0, 0.3, 0]} radius={0.03} material={block} />
      </group>
      {/* radiator in front of the cylinder */}
      <RoundedBox
        size={[0.07, 0.34, 0.36]}
        at={[0.53, 0.5, 0]}
        rotation={[0, 0, -0.2]}
        radius={0.02}
        material={ink}
      />
    </group>
  );
}

/** Round headlamp, instrument pod, bar with grips and round mirrors. */
function Front() {
  const ink = mat(COLORS.ink, { roughness: 0.55 });
  const chrome = metal();
  const lens = mat(COLORS.paper, { roughness: 0.15, metalness: 0.1 });
  const dial = mat(COLORS.paperAlt, { roughness: 0.4 });
  return (
    <group>
      {/* headlamp: ink shell, metal ring, pale lens (off: the bike is parked) */}
      <group position={[0.8, 1.13, 0]}>
        <mesh
          geometry={sphereGeometry(0.15, 28, 16)}
          material={ink}
          position={[-0.02, 0, 0]}
          scale={[0.62, 1, 1]}
          castShadow
        />
        <mesh
          geometry={torusGeometry(0.142, 0.018, 8, 36)}
          material={chrome}
          position={[0.055, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <mesh
          geometry={sphereGeometry(0.135, 28, 12)}
          material={lens}
          position={[0.05, 0, 0]}
          scale={[0.22, 1, 1]}
        />
      </group>
      {/* brackets from the fork to the lamp */}
      {[-0.12, 0.12].map((z) => (
        <Box
          key={z}
          size={[0.14, 0.025, 0.02]}
          at={[0.7, 1.12, z]}
          material={ink}
          castShadow={false}
        />
      ))}
      {/* one round instrument pod */}
      <group position={[0.6, 1.34, 0]} rotation={[0, 0, 0.6]}>
        <Cylinder top={0.065} bottom={0.065} height={0.04} segments={24} material={ink} />
        <Cylinder
          top={0.052}
          bottom={0.052}
          height={0.005}
          segments={24}
          at={[0, 0.04, 0]}
          material={dial}
          castShadow={false}
        />
      </group>
      {/* top clamp, risers and the bar */}
      <RoundedBox size={[0.14, 0.04, 0.32]} at={[0.57, 1.25, 0]} radius={0.015} material={ink} />
      <RoundedBox size={[0.12, 0.035, 0.3]} at={[0.65, 1.03, 0]} radius={0.015} material={ink} />
      {[-0.05, 0.05].map((z) => (
        <Box key={z} size={[0.04, 0.12, 0.04]} at={[0.54, 1.28, z]} material={ink} />
      ))}
      <mesh
        geometry={cylinderGeometry(0.018, 0.018, 0.72, 10)}
        material={chrome}
        position={[0.5, 1.41, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow={false}
      />
      {[-1, 1].map((side) => (
        <group key={side}>
          {/* grip */}
          <mesh
            geometry={cylinderGeometry(0.03, 0.03, 0.13, 12)}
            material={ink}
            position={[0.49, 1.41, side * 0.3]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          {/* lever */}
          <Box
            size={[0.14, 0.012, 0.02]}
            at={[0.56, 1.4, side * 0.24]}
            rotation={[0, side * 0.35, 0]}
            material={chrome}
            castShadow={false}
          />
          {/* mirror on a stalk */}
          <mesh
            geometry={cylinderGeometry(0.009, 0.009, 0.2, 6)}
            material={ink}
            position={[0.47, 1.5, side * 0.27]}
            rotation={[side * -0.35, 0, 0.25]}
          />
          <group position={[0.44, 1.6, side * 0.31]} rotation={[0, 0, Math.PI / 2]}>
            <Cylinder top={0.058} bottom={0.058} height={0.025} segments={20} material={ink} />
          </group>
        </group>
      ))}
    </group>
  );
}

/** Tank, side panel, seat, fenders, tail and the exhaust. */
function Body() {
  const paint = mat(COLORS.fieldMuted, { roughness: 0.4 });
  const ink = mat(COLORS.ink, { roughness: 0.6 });
  const seat = mat(COLORS.ink, { roughness: 0.9 });
  const chrome = metal();
  const can = darkMetal();
  const lens = mat(COLORS.inkSoft, { roughness: 0.2, metalness: 0.2 });
  return (
    <group>
      {/* teardrop tank, nose up a little, with a metal filler cap */}
      <mesh
        geometry={tankGeometry()}
        material={paint}
        position={[0.2, 1.13, 0]}
        rotation={[0, 0, 0.1]}
        scale={[1, 0.92, 1.0]}
        castShadow
      />
      <mesh
        geometry={cylinderGeometry(0.045, 0.045, 0.025, 18)}
        material={chrome}
        position={[0.3, 1.32, 0]}
        rotation={[0, 0, 0.1]}
      />
      {/* rubber knee pads on the tank's flanks */}
      {[-1, 1].map((side) => (
        <RoundedBox
          key={side}
          size={[0.2, 0.1, 0.03]}
          at={[0.02, 1.02, side * 0.175]}
          rotation={[0, side * 0.12, 0.06]}
          radius={0.012}
          material={ink}
          castShadow={false}
        />
      ))}
      {/* side panel under the seat's nose */}
      <mesh geometry={sidePanelGeometry()} material={paint} castShadow={false} />
      {/* single flat seat on its pan */}
      <RoundedBox size={[0.8, 0.04, 0.26]} at={[-0.52, 1.0, 0]} radius={0.015} material={ink} />
      <RoundedBox size={[0.78, 0.09, 0.28]} at={[-0.52, 1.03, 0]} radius={0.04} material={seat} />
      {/* short tail with an indicator each side and the tail-light (off) */}
      <RoundedBox size={[0.16, 0.07, 0.16]} at={[-0.98, 0.98, 0]} radius={0.025} material={ink} />
      <RoundedBox
        size={[0.03, 0.05, 0.11]}
        at={[-1.065, 0.99, 0]}
        radius={0.012}
        material={lens}
        castShadow={false}
      />
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          geometry={cylinderGeometry(0.014, 0.014, 0.1, 8)}
          material={ink}
          position={[-1.02, 0.93, side * 0.12]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      ))}
      {/* short fenders: arcs over each wheel, flattened into bands */}
      <mesh
        geometry={torusGeometry(WHEEL.radius + WHEEL.tyre + 0.05, 0.03, 6, 20, 1.3)}
        material={paint}
        position={[FRONT[0], FRONT[1], 0]}
        rotation={[0, 0, 0.45]}
        scale={[1, 1, 2.6]}
        castShadow={false}
      />
      <mesh
        geometry={torusGeometry(WHEEL.radius + WHEEL.tyre + 0.04, 0.026, 6, 20, 1.0)}
        material={ink}
        position={[REAR[0], REAR[1], 0]}
        rotation={[0, 0, 1.75]}
        scale={[1, 1, 2.8]}
        castShadow={false}
      />
      {/* exhaust: header pipe, then a short upswept can with a metal end cap */}
      <mesh geometry={headerGeometry()} material={chrome} castShadow={false} />
      <group position={[-0.42, 0.44, 0.23]} rotation={[0, 0, 0.32]}>
        <mesh
          geometry={cylinderGeometry(0.075, 0.07, 0.46, 20)}
          material={can}
          position={[-0.23, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        />
        <mesh
          geometry={cylinderGeometry(0.062, 0.062, 0.03, 20)}
          material={chrome}
          position={[-0.47, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
        />
      </group>
      {/* footpegs and the side stand (left) */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          geometry={cylinderGeometry(0.018, 0.018, 0.12, 8)}
          material={chrome}
          position={[-0.12, 0.36, side * 0.2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      ))}
      <mesh
        geometry={cylinderGeometry(0.014, 0.014, 0.42, 8)}
        material={ink}
        position={[-0.14, 0.2, -0.2]}
        rotation={[0.42, 0, -0.3]}
      />
    </group>
  );
}

/**
 * The motorcycle on the road, with the helmet on its seat and, with live Strava data, a tag with
 * this year's distance on the bar.
 */
export function Motorcycle() {
  const frame = mat(COLORS.ink, { roughness: 0.5 });
  const forkUpper = mat(COLORS.ink, { roughness: 0.45 });
  const slider = metal();
  const tag = useRoomLive((state) => state.live.bikeTag) || null;

  const forkUpperRod = rod('fork', FORK_TOP, FORK_SPLIT);
  const forkLowerRod = rod('slider', FORK_SPLIT, FRONT);

  return (
    <group>
      <SoftShadow at={[0, 0, 0]} size={[3.3, 1.0]} opacity={0.22} />
      <group rotation={[LEAN, 0, 0]} scale={SCALE}>
        <Wheel at={REAR} />
        <Wheel at={FRONT} disc />
        <Rods rods={FRAME} radius={0.024} material={frame} />
        <Rods rods={SWINGARM} radius={0.03} material={frame} />
        {/* head tube */}
        <Rods rods={[rod('head', HEAD_TOP, HEAD_BOTTOM)]} radius={0.04} material={frame} />
        {/* fork legs: thick upper tubes, metal sliders down to the axle */}
        <Rods
          rods={[
            {
              ...forkUpperRod,
              key: 'fu:l',
              position: [forkUpperRod.position[0], forkUpperRod.position[1], -0.12],
            },
            {
              ...forkUpperRod,
              key: 'fu:r',
              position: [forkUpperRod.position[0], forkUpperRod.position[1], 0.12],
            },
          ]}
          radius={0.036}
          material={forkUpper}
        />
        <Rods
          rods={[
            {
              ...forkLowerRod,
              key: 'fl:l',
              position: [forkLowerRod.position[0], forkLowerRod.position[1], -0.12],
            },
            {
              ...forkLowerRod,
              key: 'fl:r',
              position: [forkLowerRod.position[0], forkLowerRod.position[1], 0.12],
            },
          ]}
          radius={0.026}
          material={slider}
        />
        <Engine />
        <Body />
        <Front />
        <Helmet />
        <RidingGloves />
        {tag ? <DistanceTag text={tag} /> : null}
      </group>
    </group>
  );
}
