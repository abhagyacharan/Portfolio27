import { Color, MeshStandardMaterial, type MeshStandardMaterialParameters } from 'three';

/**
 * Shared materials for the room. `mat(color, options)` returns the same MeshStandardMaterial for
 * the same arguments, so objects never create a material per render. The defaults (rough, not
 * metallic) give the prototype's flat low-poly look.
 *
 * Don't mutate a material from `mat()` in one object: it is shared with every other user. The
 * hover tint is safe because `<Interactive>` gives its group private copies.
 */

/** Colours from prototype/index.html, by what they paint. */
export const COLORS = {
  floor: '#262d3a',
  base: '#0d1118',
  wall: '#243047',
  wallCap: '#2b3547',
  trim: '#141922',
  windowFrame: '#d9d4cb',
  wood: '#6e4b32',
  woodDark: '#4a3324',
  woodDeep: '#22180f',
  woodLight: '#d6c7ad',
  metal: '#232832',
  plastic: '#2a303b',
  cream: '#e8e1d6',
  paper: '#f1ede6',
  chair: '#1d6b62',
  shade: '#d8d2c4',
  lampGlow: '#ffb36b',
  teal: '#2ee6c5',
  tealSoft: '#9ff5e6',
  blue: '#3b82ff',
  red: '#e0525a',
  yellow: '#ffd36b',
  pink: '#ff8fb1',
  periwinkle: '#8fb4ff',
  violet: '#7b61ff',
  orange: '#ff8a5b',
  lime: '#c3f584',
  leaf: '#3f8f5a',
  leafDark: '#2f7a4c',
  pot: '#c96f4a',
  rug: '#16474e',
  rugInner: '#1c5a60',
  beanbag: '#34456b',
  cork: '#b08a5e',
  corkFrame: '#3a2c20',
  speaker: '#181b22',
  black: '#0d0d10',
} as const;

/** The teal the hover tint lerps towards. */
export const ACCENT = new Color(COLORS.teal);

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
    material = new MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...options });
    cache.set(key, material);
  }
  return material;
}

/**
 * Marks a material so `<Interactive>` leaves its emissive alone (for things that glow on their
 * own, like the lamp shade). Returns the material.
 */
export function keepEmissive<T extends { userData: Record<string, unknown> }>(material: T): T {
  material.userData.keepEmissive = true;
  return material;
}
