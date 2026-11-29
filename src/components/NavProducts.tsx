"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { services } from "@/content/services";

interface NavProductsProps {
  href: string;
  label: string;
  active: boolean;
}

const OPEN_DELAY = 60;
const CLOSE_DELAY = 220;

/**
 * The Products pill and its panel (desktop nav, 860px and up). Opens on mouse hover and keyboard focus.
 * On touch screens the first tap opens the panel and a second tap follows the link; the panel also links to the
 * full shelf. Escape, a tap outside, leaving the panel and following a link all close it.
 */
export function NavProducts({ href, label, active }: NavProductsProps) {
  const pathname = usePathname();
  const panelId = useId();
  const itemRef = useRef<HTMLLIElement>(null);
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const tap = useRef<{ type: string; wasOpen: boolean } | null>(null);
  const [open, setOpen] = useState(false);
  // The panel lines up with the pill's left edge; an invisible strip from the pill down to the panel lets the
  // pointer cross the gap without closing it. Both are measured on open.
  const [bridge, setBridge] = useState<CSSProperties>({});

  // Close after any navigation (links, back/forward).
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setOpen(false);
  }

  const show = useCallback(() => {
    window.clearTimeout(timer.current);
    const trigger = triggerRef.current;
    const header = trigger?.closest<HTMLElement>(".nav");
    if (trigger && header) {
      const t = trigger.getBoundingClientRect();
      const h = header.getBoundingClientRect();
      setBridge({
        "--bridge-x": `${t.left - h.left}px`,
        "--bridge-h": `${Math.max(0, h.bottom - t.bottom)}px`,
      } as CSSProperties);
    }
    setOpen(true);
  }, []);

  const hide = useCallback(() => {
    window.clearTimeout(timer.current);
    setOpen(false);
  }, []);

  const later = (fn: () => void, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(fn, ms);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const item = itemRef.current;
      if (item && document.activeElement instanceof Node && item.contains(document.activeElement)) {
        triggerRef.current?.focus();
      }
      hide();
    };
    const onDown = (e: globalThis.PointerEvent) => {
      if (e.target instanceof Node && !itemRef.current?.contains(e.target)) hide();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, hide]);

  const isMouse = (e: PointerEvent) => e.pointerType === "mouse";

  const pick = (e: MouseEvent<HTMLAnchorElement>) => {
    hide();
    e.currentTarget.blur();
  };

  return (
    <li
      ref={itemRef}
      className="has-drop"
      onPointerEnter={(e) => isMouse(e) && later(show, OPEN_DELAY)}
      onPointerLeave={(e) => isMouse(e) && later(hide, CLOSE_DELAY)}
      onFocus={(e) => {
        if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) show();
      }}
      onBlur={(e) => {
        if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) hide();
      }}
    >
      <Link
        ref={triggerRef}
        className="pill"
        href={href}
        aria-current={active ? "page" : undefined}
        aria-expanded={open}
        aria-controls={panelId}
        onPointerDown={(e) => {
          tap.current = { type: e.pointerType, wasOpen: open };
        }}
        onClick={(e) => {
          const t = tap.current;
          tap.current = null;
          // Touch and pen have no hover: the first tap opens the panel instead of leaving the page.
          if (t && t.type !== "mouse" && !t.wasOpen) {
            e.preventDefault();
            show();
            return;
          }
          hide();
        }}
      >
        <span>
          {label}
          <span className="drop-caret" aria-hidden="true" />
        </span>
      </Link>
      <div id={panelId} className="nav-drop" data-open={open ? "1" : "0"} style={bridge}>
        <div className="nd-inner">
          <ul className="nd-list">
            {services.map((s) => (
              <li key={s.slug}>
                <Link className="nd-link" href={`/manufacturing/${s.slug}/`} onClick={pick}>
                  <span>{s.label}</span>
                  <span className="nd-arrow" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <Link className="pill solid" href={href} onClick={pick}>
            All products
          </Link>
        </div>
      </div>
    </li>
  );
}
