/** Below this scale the preview box is invisible: it has finished scaling out (or never showed). */
const HIDDEN_SCALE = 0.01;

/**
 * How the hover preview should arrive at a row: `snap` puts the box at the pointer at once (it is
 * fully hidden, so there is nothing to fly in from the corner), `glide` keeps its position and
 * lets it follow (it is showing, or still scaling out, so snapping would make it jump).
 */
export function previewEntry(scale: number): 'snap' | 'glide' {
  return scale < HIDDEN_SCALE ? 'snap' : 'glide';
}
