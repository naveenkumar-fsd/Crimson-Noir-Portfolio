let cached: boolean | undefined;
/** True when the browser can create a WebGL context. */
export function hasWebGL(): boolean {
  if (cached === undefined) {
    try {
      const c = document.createElement("canvas");
      cached = !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      cached = false;
    }
  }
  return cached;
}
