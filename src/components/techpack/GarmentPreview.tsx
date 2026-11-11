"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { garmentTypes, washes, fits } from "@/content/techpack";
import { getLenis } from "@/lib/lenis";
import { usePrefersReducedMotion } from "@/lib/use-media";
import { detectPreviewMode, type PreviewMode } from "./capability";
import { GarmentPreview2D } from "./GarmentPreview2D";
import type { TurnRequest } from "./GarmentPreview3D";
import { colourwayName } from "./logic";
import { angleForFocus, BACK_ANGLE, FRONT_ANGLE, previewSpec, REST_ANGLE, uses3D, type PreviewSpec } from "./preview";
import { getDraft, getFocus, getServerFocus, subscribeDraft, subscribeFocus, type PreviewFocus } from "./store";

// three + R3F + drei live only in this chunk, fetched when a 3D-capable garment is previewed.
const GarmentPreview3D = dynamic(() => import("./GarmentPreview3D"), { ssr: false });

const subscribeNever = () => () => {};
const PHONE = "(max-width: 759.98px)";
const TEXT_INPUT = 'input[type="text"], input[type="email"], input[type="tel"], input[type="number"], input[type="date"], input:not([type]), textarea';

class CanvasBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("3D preview failed to start; using the 2D preview instead.", error);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const labelOf = (list: readonly { id: string; label: string }[], id: string) => list.find((x) => x.id === id)?.label ?? "";

function caption(spec: PreviewSpec): string {
  const parts = [
    labelOf(garmentTypes, spec.garment) || "Your garment",
    spec.fit ? labelOf(fits, spec.fit) : "",
    spec.wash !== "none" ? `${labelOf(washes, spec.wash)} wash` : "",
  ];
  return parts.filter(Boolean).join(" · ");
}

/**
 * The live garment beside the tech pack builder. Reads the draft from the shared store, so it changes as the
 * visitor builds: the hoodie model for hoodies and sweatshirts (3D), the flat sketch for everything else or when
 * 3D is unavailable (2D). Sticky on the right on desktop and tablet; a compact sticky strip on phones that can be
 * collapsed. The garment itself is decorative (aria-hidden): the builder carries all of the information.
 */
export function GarmentPreview({ mode }: { mode: "build" | "send" }) {
  const snap = useSyncExternalStore(subscribeDraft, getDraft, () => null);
  const focus = useSyncExternalStore(subscribeFocus, getFocus, getServerFocus);
  const detected = useSyncExternalStore<PreviewMode>(subscribeNever, detectPreviewMode, () => "pending");
  const reduced = usePrefersReducedMotion();

  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [typing, setTyping] = useState(false);
  const [turn, setTurn] = useState<TurnRequest>({ angle: REST_ANGLE, key: 0 });
  const [side, setSide] = useState<"front" | "back">("front");

  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const keepTop = useRef<number | null>(null);

  // The artwork step's focus turns the garment (adjusting state during render, not in an effect).
  const [prevFocus, setPrevFocus] = useState<PreviewFocus>(focus);
  if (focus !== prevFocus) {
    setPrevFocus(focus);
    const angle = angleForFocus(focus);
    setTurn((t) => ({ angle, key: t.key + 1 }));
    setSide(Math.cos(angle) >= 0 ? "front" : "back");
  }

  // Which colourway is previewed: the swatch picked here, or the one the visitor just changed or added.
  const colourways = useMemo(() => snap?.data.colourways ?? [], [snap]);
  const hexes = colourways.map((c) => c.hex).join(",");
  const [cw, setCw] = useState(0);
  const [prevHexes, setPrevHexes] = useState(hexes);
  if (hexes !== prevHexes) {
    const before = prevHexes.split(",");
    const after = hexes.split(",");
    setPrevHexes(hexes);
    if (after.length > before.length) setCw(after.length - 1);
    else if (after.length === before.length) {
      const changed = after.findIndex((h, i) => h !== before[i]);
      if (changed >= 0) setCw(changed);
    }
  }
  const cwIndex = Math.min(cw, Math.max(0, colourways.length - 1));

  const specKey = snap ? JSON.stringify(previewSpec(snap.data, cwIndex)) : "";
  const spec = useMemo(() => (specKey ? (JSON.parse(specKey) as PreviewSpec) : null), [specKey]);

  const kind: "pending" | "3d" | "2d" =
    !spec || detected === "pending" ? "pending" : uses3D(spec.garment) && detected === "3d" && !failed ? "3d" : "2d";
  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);
  const onSide = useCallback((s: "front" | "back") => setSide(s), []);

  // Render only while the stage is on screen (and not collapsed: display none never intersects).
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(Boolean(e?.isIntersecting)), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Phones: while typing in a text field, the preview stops being sticky so the field and the keyboard have room.
  useEffect(() => {
    const mql = window.matchMedia(PHONE);
    const onIn = (e: FocusEvent) => {
      const t = e.target;
      if (mql.matches && t instanceof Element && t.matches(TEXT_INPUT) && t.closest("#tech-pack")) setTyping(true);
    };
    const onOut = () => setTyping(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  // Collapsing while stuck at the top would pull the page up under the visitor: keep the content where it was.
  const toggle = () => {
    const el = rootRef.current;
    if (el) {
      const top = el.getBoundingClientRect().top;
      const stickyTop = Number.parseFloat(getComputedStyle(el).top) || 0;
      keepTop.current = getComputedStyle(el).position === "sticky" && top <= stickyTop + 1 ? el.offsetHeight : null;
    }
    setCollapsed((c) => !c);
  };
  useLayoutEffect(() => {
    const before = keepTop.current;
    const el = rootRef.current;
    keepTop.current = null;
    if (before === null || !el) return;
    const delta = el.offsetHeight - before;
    if (!delta) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(window.scrollY + delta, { immediate: true, force: true });
    else window.scrollBy(0, delta);
  }, [collapsed]);

  const turnTo = (s: "front" | "back") => {
    setSide(s);
    setTurn((t) => ({ angle: s === "front" ? FRONT_ANGLE : BACK_ANGLE, key: t.key + 1 }));
  };

  const note =
    kind === "2d"
      ? uses3D(spec?.garment ?? "")
        ? "( 2D preview ) Your device is showing the flat sketch."
        : "( 2D preview )"
      : spec?.garment === "sweatshirt"
        ? "( Preview shown on a hoodie base ) Drag to turn."
        : "Drag to turn.";
  const labelText = spec?.neckLabel === "woven" ? "( Woven label )" : spec?.neckLabel === "printed" ? "( Printed label )" : "";

  return (
    <aside
      ref={rootRef}
      className="tpv"
      aria-label="Live garment preview"
      data-collapsed={collapsed}
      data-typing={typing}
      data-mode={mode}
      data-kind={kind}
    >
      <div className="tpv-head">
        <p className="br tpv-k">
          <span className="tpv-live" aria-hidden="true" />( Live preview )<span className="tpv-cap">{spec ? caption(spec) : ""}</span>
        </p>
        {spec && <span className="tpv-chip" style={{ background: spec.colour }} aria-hidden="true" />}
        <button type="button" className="tpv-toggle" aria-expanded={!collapsed} aria-controls="tpv-body" onClick={toggle}>
          {collapsed ? "Show" : "Hide"}
          <span className="sr-only"> garment preview</span>
        </button>
      </div>

      <div className="tpv-body" id="tpv-body">
        <div className="tpv-stage" ref={stageRef} aria-hidden="true">
          {kind === "3d" && spec && (
            <>
              <CanvasBoundary onError={onError}>
                <GarmentPreview3D
                  spec={spec}
                  turn={turn}
                  active={active}
                  reduced={reduced}
                  onReady={onReady}
                  onSide={onSide}
                  labelRef={labelRef}
                />
              </CanvasBoundary>
              <div className="tpv-callout br" ref={labelRef} data-on="false">
                <i />
                <span>{labelText}</span>
              </div>
            </>
          )}
          {kind === "2d" && spec && <GarmentPreview2D spec={spec} view={side} />}
          {(kind === "pending" || (kind === "3d" && !ready)) && (
            <div className="tpv-poster br">
              <div>
                {kind === "3d" ? "( Loading 3D preview )" : "( Preview )"}
                <i />
              </div>
            </div>
          )}
        </div>

        <div className="tpv-bar">
          <div className="tp-seg tpv-seg" role="group" aria-label="Preview side">
            {(["front", "back"] as const).map((s) => (
              <button key={s} type="button" className="tp-seg-btn" aria-pressed={side === s} onClick={() => turnTo(s)}>
                {s === "front" ? "Front" : "Back"}
              </button>
            ))}
          </div>
          {colourways.length > 1 && (
            <div className="tpv-swatches" role="group" aria-label="Previewed colourway">
              {colourways.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  className="tpv-swatch"
                  aria-pressed={i === cwIndex}
                  aria-label={colourwayName(c, i)}
                  title={colourwayName(c, i)}
                  onClick={() => setCw(i)}
                >
                  <span style={{ background: c.hex }} />
                </button>
              ))}
            </div>
          )}
        </div>
        <p className="tpv-note" data-key={kind === "2d" || spec?.garment === "sweatshirt"}>
          {note}
        </p>
      </div>
    </aside>
  );
}
