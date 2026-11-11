"use client";

/**
 * Picks the live garment preview once per page load: "3d" (the hoodie model) or "2d" (the flat sketch).
 * Same rules as the home hero (src/components/hero/capability.ts), except that reduced motion keeps 3D:
 * the preview only moves when the visitor changes something, and the turn tweens are skipped instead.
 *  - "2d": no WebGL2, a software renderer, Save-Data, or a low-end device (≤ 2 GB RAM or < 4 cores)
 *  - "3d": everything else
 * `?preview=3d|2d` forces a mode (QA; headless Chrome only has a software renderer).
 */
export type PreviewMode = "pending" | "3d" | "2d";

interface NavigatorHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

let cached: PreviewMode | null = null;

function hasCapableWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

export function detectPreviewMode(): PreviewMode {
  if (cached) return cached;
  const forced = new URLSearchParams(window.location.search).get("preview");
  if (forced === "3d" || forced === "2d") return (cached = forced);
  const nav = navigator as NavigatorHints;
  const lowEnd =
    nav.connection?.saveData === true ||
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
    (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency < 4);
  cached = !lowEnd && hasCapableWebGL() ? "3d" : "2d";
  return cached;
}
