import type { CSSProperties } from "react";
import type { View } from "@/content/techpack";
import { GarmentFlat } from "./GarmentFlat";
import { luminance, type PreviewSpec } from "./preview";

/**
 * The 2D live preview: the flat sketch filled with the fabric colour, the wash as an SVG filter and the
 * placements as numbered markers. Used for garments the hoodie model can't show, and as the fallback when
 * 3D is unavailable (no WebGL2, software renderer, low-end device) or fails.
 */
export function GarmentPreview2D({ spec, view }: { spec: PreviewSpec; view: View }) {
  const dark = luminance(spec.colour) < 0.18;
  const style = {
    "--tpv-fabric": spec.colour,
    "--tpv-line": dark ? "rgba(244, 242, 238, 0.7)" : "rgba(13, 12, 11, 0.75)",
    "--tpv-wash": spec.wash === "none" ? "none" : `url(#tpv-wash-${spec.wash})`,
  } as CSSProperties;
  return (
    <div className="tpv-flat" style={style} data-fit={spec.fit || "regular"}>
      <WashFilters />
      <GarmentFlat
        className="tpv-flat-svg"
        garment={spec.garment}
        view={view}
        markers={spec.placements.map((p) => ({ id: p.zone, n: p.n }))}
      />
    </div>
  );
}

/** Wash treatments, applied to the garment body shapes with CSS `filter: url(#…)`. */
function WashFilters() {
  return (
    <svg className="tpv-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        {/* Acid: marbled light blotches. */}
        <filter id="tpv-wash-acid" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="7" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.92  0 0 0 0 0.91  0 0 0 0 0.88  7 0 0 0 -3.3" result="b" />
          <feComposite in="b" in2="SourceAlpha" operator="in" result="bc" />
          <feComponentTransfer in="bc" result="bl">
            <feFuncA type="linear" slope="0.62" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="bl" />
          </feMerge>
        </filter>
        {/* Mineral: a softer, cloudy fade. */}
        <filter id="tpv-wash-mineral" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="2" seed="3" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.85  0 0 0 0 0.84  0 0 0 0 0.82  3 0 0 0 -1.25" result="b" />
          <feComposite in="b" in2="SourceAlpha" operator="in" result="bc" />
          <feComponentTransfer in="bc" result="bl">
            <feFuncA type="linear" slope="0.45" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="bl" />
          </feMerge>
        </filter>
        {/* Enzyme: slightly faded, softened colour. */}
        <filter id="tpv-wash-enzyme">
          <feColorMatrix type="saturate" values="0.7" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="0.84" intercept="0.09" />
            <feFuncG type="linear" slope="0.84" intercept="0.09" />
            <feFuncB type="linear" slope="0.84" intercept="0.08" />
          </feComponentTransfer>
        </filter>
        {/* Distressed: worn, lighter edges plus abrasion speckle. */}
        <filter id="tpv-wash-distressed" x="0" y="0" width="100%" height="100%">
          <feMorphology in="SourceAlpha" operator="erode" radius="5" result="inner" />
          <feComposite in="SourceAlpha" in2="inner" operator="out" result="edge" />
          <feGaussianBlur in="edge" stdDeviation="2.5" result="edgeSoft" />
          <feFlood floodColor="#ebe6dc" floodOpacity="0.55" result="pale" />
          <feComposite in="pale" in2="edgeSoft" operator="in" result="worn" />
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="1" seed="11" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.93  0 0 0 0 0.92  0 0 0 0 0.9  9 0 0 0 -5.6" result="speck" />
          <feComposite in="speck" in2="SourceAlpha" operator="in" result="speckIn" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="worn" />
            <feMergeNode in="speckIn" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}
