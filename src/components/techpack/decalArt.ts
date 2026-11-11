"use client";

/**
 * Placeholder artwork for the 3D preview's placement decals, drawn on a canvas per zone and technique:
 * a colour/alpha map plus, for raised techniques, a bump map. Only imported by GarmentPreview3D.
 */
import * as THREE from "three";
import type { TechniqueId } from "@/content/techpack";

const YELLOW = "#ffe500";

export interface DecalLook {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture | null;
  bumpScale: number;
  roughness: number;
  metalness: number;
  dispose: () => void;
}

interface ArtInput {
  zone: string;
  n: number;
  technique: TechniqueId | "";
  /** Artwork width / height. */
  aspect: number;
  /** Placeholder ink colour (contrasts with the fabric). */
  ink: string;
  /** Text colour on an appliqué patch (the patch itself is in the ink colour). */
  patchText: string;
}

function displayFont(): string {
  const v = typeof document !== "undefined" ? getComputedStyle(document.documentElement).getPropertyValue("--font-gabarito").trim() : "";
  return v ? `${v}, "Arial Black", sans-serif` : `"Arial Black", sans-serif`;
}

/** Text lines for each zone, in the site's voice: a placeholder with the yellow full stop. */
function linesFor(zone: string): string[] {
  switch (zone) {
    case "left-chest":
    case "hood":
      return ["LOGO"];
    case "centre-chest":
    case "back-yoke":
    case "left-sleeve":
    case "right-sleeve":
      return ["YOUR BRAND"];
    default:
      return ["YOUR", "ART"];
  }
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  return { c, ctx };
}

/** Draws the text block (with its yellow full stop) fitted into the box, in "fill" and returns the font size used. */
function drawText(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  box: { x: number; y: number; w: number; h: number },
  fill: string | CanvasGradient,
  dot: string | null,
) {
  const family = displayFont();
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  let size = box.h / (lines.length * 0.86);
  ctx.font = `900 ${size}px ${family}`;
  const widest = Math.max(...lines.map((l, i) => ctx.measureText(l + (i === lines.length - 1 ? "." : "")).width));
  if (widest > box.w) size *= box.w / widest;
  ctx.font = `900 ${size}px ${family}`;
  const lineH = size * 0.86;
  const blockH = lineH * lines.length;
  const top = box.y + (box.h - blockH) / 2;
  lines.forEach((l, i) => {
    const w = ctx.measureText(l + (i === lines.length - 1 ? "." : "")).width;
    const x = box.x + (box.w - w) / 2;
    const y = top + lineH * (i + 1) - size * 0.1;
    ctx.fillStyle = fill;
    ctx.fillText(l, x, y);
    if (i === lines.length - 1) {
      ctx.fillStyle = dot ?? fill;
      ctx.fillText(".", x + ctx.measureText(l).width, y);
    }
  });
  return size;
}

/** Satin-stitch texture: thin diagonal ridges, clipped to whatever is already drawn. */
function stitches(ctx: CanvasRenderingContext2D, w: number, h: number, light: string, dark: string, gap: number) {
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  ctx.lineWidth = gap * 0.5;
  for (let i = -h; i < w + h; i += gap) {
    ctx.strokeStyle = (i / gap) % 2 === 0 ? light : dark;
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + h * 0.6, h);
    ctx.stroke();
  }
  ctx.restore();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function texture(c: HTMLCanvasElement, colour: boolean): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

export function makeDecalLook({ zone, n, technique, aspect, ink, patchText }: ArtInput): DecalLook {
  const long = zone === "full-front" || zone === "full-back" ? 640 : 384;
  // Sleeves are drawn sideways (the text runs down the sleeve).
  const vertical = zone.endsWith("sleeve");
  const W = Math.round(aspect >= 1 ? long : long * aspect);
  const H = Math.round(aspect >= 1 ? long / aspect : long);
  const art = canvas(W, H);
  const bumpC = technique === "puff" || technique === "embroidery" || technique === "puff-embroidery" || technique === "applique" ? canvas(W, H) : null;
  const a = art.ctx;
  const b = bumpC?.ctx ?? null;
  if (b) {
    b.fillStyle = "#000";
    b.fillRect(0, 0, W, H);
  }

  // Text box in the canvas's own orientation.
  const pad = Math.min(W, H) * 0.08;
  const big = zone === "full-front" || zone === "full-back";
  const lines = linesFor(zone);
  const withBox = (ctx: CanvasRenderingContext2D, draw: (box: { x: number; y: number; w: number; h: number }) => void) => {
    ctx.save();
    if (vertical) {
      ctx.translate(W / 2, H / 2);
      ctx.rotate(Math.PI / 2);
      ctx.translate(-H / 2, -W / 2);
      draw({ x: pad, y: pad, w: H - pad * 2, h: W - pad * 2 });
    } else {
      draw({ x: pad, y: big ? pad * 2.2 : pad, w: W - pad * 2, h: H - pad * (big ? 4.4 : 2) });
    }
    ctx.restore();
  };

  const look = { bumpScale: 0, roughness: 0.9, metalness: 0 };

  switch (technique) {
    case "dtf": {
      withBox(a, (box) => {
        const g = a.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
        g.addColorStop(0, YELLOW);
        g.addColorStop(0.45, "#ff7a1a");
        g.addColorStop(1, "#3b6fd8");
        drawText(a, lines, box, g, ink);
      });
      look.roughness = 0.55;
      break;
    }
    case "reflective": {
      withBox(a, (box) => {
        const g = a.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
        g.addColorStop(0, "#f2f4f5");
        g.addColorStop(0.5, "#aeb3b8");
        g.addColorStop(1, "#e4e7ea");
        drawText(a, lines, box, g, null);
      });
      look.roughness = 0.22;
      look.metalness = 0.85;
      break;
    }
    case "puff": {
      withBox(a, (box) => drawText(a, lines, box, ink, YELLOW));
      if (b) {
        b.filter = `blur(${Math.max(2, Math.round(W / 90))}px)`;
        withBox(b, (box) => drawText(b, lines, box, "#fff", "#fff"));
        b.filter = "none";
      }
      look.bumpScale = 9;
      look.roughness = 1;
      break;
    }
    case "embroidery":
    case "puff-embroidery": {
      const raised = technique === "puff-embroidery";
      withBox(a, (box) => drawText(a, lines, box, ink, YELLOW));
      const gap = Math.max(3, Math.round(W / 110));
      stitches(a, W, H, "rgba(255,255,255,0.22)", "rgba(0,0,0,0.22)", gap);
      if (b) {
        if (raised) b.filter = `blur(${Math.max(3, Math.round(W / 60))}px)`;
        withBox(b, (box) => drawText(b, lines, box, raised ? "#fff" : "#9a9a9a", raised ? "#fff" : "#9a9a9a"));
        b.filter = "none";
        stitches(b, W, H, "rgba(255,255,255,0.55)", "rgba(0,0,0,0.35)", gap);
      }
      look.bumpScale = raised ? 14 : 5;
      look.roughness = 0.55;
      break;
    }
    case "applique": {
      const r = Math.min(W, H) * 0.12;
      const inset = Math.min(W, H) * 0.03;
      roundRect(a, inset, inset, W - inset * 2, H - inset * 2, r);
      a.fillStyle = ink;
      a.fill();
      // Stitched edge.
      a.save();
      a.setLineDash([Math.min(W, H) * 0.035, Math.min(W, H) * 0.025]);
      a.lineWidth = Math.max(2, Math.min(W, H) * 0.014);
      a.strokeStyle = YELLOW;
      roundRect(a, inset * 2.6, inset * 2.6, W - inset * 5.2, H - inset * 5.2, r * 0.8);
      a.stroke();
      a.restore();
      withBox(a, (box) => drawText(a, lines, { x: box.x + pad * 0.6, y: box.y + pad * 0.6, w: box.w - pad * 1.2, h: box.h - pad * 1.2 }, patchText, YELLOW));
      if (b) {
        b.filter = `blur(${Math.max(2, Math.round(W / 120))}px)`;
        roundRect(b, inset * 1.5, inset * 1.5, W - inset * 3, H - inset * 3, r);
        b.fillStyle = "#bdbdbd";
        b.fill();
        b.filter = "none";
        b.save();
        b.setLineDash([Math.min(W, H) * 0.035, Math.min(W, H) * 0.025]);
        b.lineWidth = Math.max(2, Math.min(W, H) * 0.014);
        b.strokeStyle = "#fff";
        roundRect(b, inset * 2.6, inset * 2.6, W - inset * 5.2, H - inset * 5.2, r * 0.8);
        b.stroke();
        b.restore();
      }
      look.bumpScale = 6;
      look.roughness = 0.85;
      break;
    }
    default: {
      // Screen print (and "not sure yet"): flat, one colour.
      withBox(a, (box) => drawText(a, lines, box, ink, YELLOW));
      look.roughness = 0.92;
    }
  }

  // Big placements get a small numbered bracket label, matching the sketch pins.
  if (big && technique !== "applique") {
    a.save();
    a.font = `600 ${Math.round(W * 0.045)}px ${displayFont()}`;
    a.fillStyle = ink;
    a.globalAlpha = 0.8;
    a.textBaseline = "top";
    a.fillText(`( ${String(n).padStart(2, "0")} )`, pad, pad * 0.8);
    a.restore();
  }

  const map = texture(art.c, true);
  const bump = bumpC ? texture(bumpC.c, false) : null;
  return {
    map,
    bump,
    ...look,
    dispose: () => {
      map.dispose();
      bump?.dispose();
    },
  };
}
