import { Color, MeshStandardMaterial, type MeshStandardMaterialParameters } from 'three';

/**
 * Shared materials for the room. `mat(color, options)` returns the same MeshStandardMaterial for
 * the same arguments, so objects never create a material per render. The defaults (rough, not
 * metallic) give a flat, soft illustration look.
 *
 * Don't mutate a material from `mat()` in one object: it is shared with every other user. The
 * hover tint is safe because `<Interactive>` gives its group private copies.
 */

/**
 * The room's palette, mapped from the Signal tokens (src/styles/tokens.css, paper theme). Object
 * files use these names only, never a hex of their own. A few shades have no token of their own;
 * they are mixes of tokens (noted on each) so the room stays inside the site's palette: paper and
 * ink, the blue field, and one orange signal per view.
 */
export const COLORS = {
  /* Paper and ink. */
  paper: '#fbfbf9', // --bg
  paperAlt: '#f1f1ee', // --surface-alt
  paperSunk: '#e6e6e1', // --surface-sunk
  line: '#dadad7', // --line (14 % ink on --bg, as a solid)
  lineStrong: '#b9b9b6', // --line-strong (28 % ink on --bg, as a solid)
  greyMid: '#8b8b88', // mix: 50 % --muted, 50 % --line-strong (the brick ball's trench and dish)
  muted: '#5e5e5a', // --muted
  inkSoft: '#2e2e2b', // --ink-soft
  ink: '#0f0f0e', // --ink
  inkRaised: '#1d1d1b', // --surface-alt in the ink theme
  inkLine: '#3b3b38', // --line in the ink theme (16 % paper on ink, as a solid)

  /* The blue field. */
  field: '#0b63ce', // --field
  fieldHi: '#3f8ef0', // --field-hi
  fieldTint: '#c9dcf2', // mix: 22 % --field on --bg
  fieldMist: '#e3ecf7', // mix: 10 % --field on --bg
  fieldMuted: '#2f5f9c', // mix: 60 % --field, 40 % --muted (the motorcycle's paint)
  fieldDeep: '#0d3d78', // mix: 55 % --field, 45 % --ink

  /* The one orange accent. */
  signal: '#ff4a1c', // --signal
  signalMuted: '#ae543b', // mix: 50 % --signal, 50 % --muted (one book spine; not a second signal)

  /*
   * The puzzle cube's stickers: the classic six, greyed a little with --muted so they sit with
   * the palette (no tokens of their own). White and blue use --bg and --field.
   */
  cubeRed: '#b8423a',
  cubeOrange: '#dc7a3c',
  cubeYellow: '#e2c25a',
  cubeGreen: '#46845c',

  /* Light sources (self-lit, never a surface colour). */
  lampGlow: '#fff1dc', // mix: 12 % --signal on --bg (a warm white bulb)
  screenGlow: '#9cc4f6', // mix: 50 % --field-hi on --bg (monitor and keyboard light)

  /* The one natural colour: the plants (no token; a green greyed with --muted). */
  leaf: '#6f8f78',
  leafDeep: '#4f6e5a',
} as const;

/** The blue the hover tint lerps towards. */
export const ACCENT = new Color(COLORS.fieldHi);

const cache = new Map<string, MeshStandardMaterial>();

function keyPart(value: unknown): string {
  if (value instanceof Color) return value.getHexString();
  if (value && typeof value === 'object' && 'uuid' in value) return String(value.uuid);
  return String(value);
}

type MatOptions = Omit<MeshStandardMaterialParameters, 'color'>;

/** A shared standard material. Same colour and options give the same instance. */
export function mat(color: string, options: MatOptions = {}): MeshStandardMaterial {
  const entries = Object.entries(options).sort(([a], [b]) => a.localeCompare(b));
  const key = `${color}|${entries.map(([k, v]) => `${k}=${keyPart(v)}`).join(',')}`;
  let material = cache.get(key);
  if (!material) {
    material = new MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...options });
    cache.set(key, material);
  }
  return material;
}

/** Brushed metal for small details (spokes, forks, stands): light, a little shiny. */
export const metal = () => mat(COLORS.lineStrong, { roughness: 0.38, metalness: 0.55 });

/** Dark metal (engine, exhaust can, frames). */
export const darkMetal = () => mat(COLORS.inkSoft, { roughness: 0.45, metalness: 0.45 });

/**
 * Marks a material so `<Interactive>` leaves its emissive alone (for things that glow on their
 * own, like the lamp shade). Returns the material.
 */
export function keepEmissive<T extends { userData: Record<string, unknown> }>(material: T): T {
  material.userData.keepEmissive = true;
  return material;
}
