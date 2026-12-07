/**
 * True when the browser can create a WebGL context. Checked before the canvas code is loaded, so
 * browsers without WebGL never download three.js and get the still with hotspot buttons instead.
 */
export function hasWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!gl) return false;
    // Free the probe context straight away; browsers cap how many can exist.
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}
