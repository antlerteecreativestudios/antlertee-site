/**
 * What the live garment preview shows, derived from the tech pack draft. Shared by the 3D and the 2D preview.
 * Pure functions only (no three.js here), so the 2D path never pulls in the 3D chunk.
 */
import {
  zonesFor,
  type FitId,
  type GarmentId,
  type NeckLabelId,
  type TechniqueId,
  type TechPack,
  type View,
  type WashId,
} from "@/content/techpack";
import type { PreviewFocus } from "./store";

/** The hoodie model covers hoodies and sweatshirts (and the not-yet-chosen state); everything else is drawn flat. */
export const uses3D = (garment: GarmentId | ""): boolean => garment === "" || garment === "hoodie" || garment === "sweatshirt";

export interface PreviewPlacement {
  zone: string;
  /** Number in the placement list (matches the sketch pins). */
  n: number;
  technique: TechniqueId | "";
  /** Artwork size in inches. */
  w: number;
  h: number;
}

export interface PreviewSpec {
  garment: GarmentId | "";
  /** Fabric colour (hex) of the previewed colourway. */
  colour: string;
  wash: WashId;
  fit: FitId | "";
  drop: boolean;
  placements: PreviewPlacement[];
  neckLabel: NeckLabelId | "";
  hangTag: boolean;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Reads an artwork size such as "10 x 12 in", "25×30cm", "4 inch" or "approx. 3.5 × 3.5 in" (inches).
 * Numbers without a unit are inches unless they only make sense as centimetres (over 20).
 */
export function parseSizeInches(text: string): { w: number; h: number } | null {
  const m = /(\d+(?:[.,]\d+)?)\s*(cm|mm|in|inch(?:es)?|"|”)?\s*(?:(?:x|×|by|\*)\s*(\d+(?:[.,]\d+)?)\s*(cm|mm|in|inch(?:es)?|"|”)?)?/i.exec(text);
  if (!m || !m[1]) return null;
  const a = Number.parseFloat(m[1].replace(",", "."));
  const b = m[3] ? Number.parseFloat(m[3].replace(",", ".")) : a;
  if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0 || b <= 0) return null;
  const unit = (m[4] ?? m[2] ?? "").toLowerCase();
  const factor = unit === "cm" ? 1 / 2.54 : unit === "mm" ? 1 / 25.4 : unit ? 1 : Math.max(a, b) > 20 ? 1 / 2.54 : 1;
  return { w: clamp(a * factor, 1, 16), h: clamp(b * factor, 1, 20) };
}

export function previewSpec(d: TechPack, colourIndex: number): PreviewSpec {
  const zones = zonesFor(d.garment);
  const placements: PreviewPlacement[] = [];
  zones.forEach((z) => {
    const p = d.placements[z.id];
    if (!p) return;
    const size = parseSizeInches(p.size) ?? parseSizeInches(z.size) ?? { w: 4, h: 4 };
    placements.push({ zone: z.id, n: placements.length + 1, technique: p.technique, ...size });
  });
  const cw = d.colourways[colourIndex] ?? d.colourways[0];
  return {
    garment: d.garment,
    colour: cw?.hex ?? "#111111",
    wash: d.wash,
    fit: d.fit,
    drop: d.dropShoulder === "yes",
    placements,
    neckLabel: d.neckLabel,
    hangTag: d.hangTag,
  };
}

/** Zones printed on the back of the garment. Sleeves count as front (they show from the side). */
const BACK_ZONES = new Set(["hood", "back-yoke", "full-back", "back-pocket", "back-leg"]);
export const isBackZone = (zone: string): boolean => BACK_ZONES.has(zone);

/** Resting angle: a 3/4 view of the front, turned to show the wearer's left side (left chest, left sleeve). */
export const REST_ANGLE = -0.55;
/** The Front / Back buttons: square on, with a hint of depth. */
export const FRONT_ANGLE = -0.2;
export const BACK_ANGLE = Math.PI + 0.2;

/** The model angle (radians about Y) that shows what the visitor is working on. */
export function angleForFocus(f: PreviewFocus): number {
  switch (f.zone) {
    case "left-chest":
      return -0.4;
    case "centre-chest":
    case "full-front":
      return -0.18;
    case "left-sleeve":
      return -Math.PI / 2 + 0.38;
    case "right-sleeve":
      return Math.PI / 2 - 0.38;
    case "hood":
      return Math.PI + 0.15;
    case "back-yoke":
    case "full-back":
      return Math.PI + 0.22;
    default:
      return f.view === "back" ? Math.PI + 0.22 : REST_ANGLE;
  }
}

/** Which side of the flat sketch to show for a focus (2D preview). */
export function viewForFocus(f: PreviewFocus): View {
  if (f.zone) return isBackZone(f.zone) ? "back" : "front";
  return f.view ?? "front";
}

/** sRGB hex → relative luminance (0 black, 1 white). */
export function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  if (!Number.isFinite(n)) return 0;
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}

/** Ink or paper, whichever reads better on the fabric colour: the placeholder artwork colour. */
export const artInk = (fabricHex: string): string => (luminance(fabricHex) > 0.3 ? "#0d0c0b" : "#f4f2ee");
