"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/use-media";

const HOLD_MS = 2200;

/** One keyword that keeps changing in place. Decorative: the parent gives screen readers and search engines the full line. */
export function KeywordSwap({ words }: { words: readonly string[] }) {
  const box = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = setInterval(() => {
      // The hero's Pause button stops this too (its icon turns into "play" while paused).
      if (document.hidden || document.querySelector(".home-hero .pr-ico-play")) return;
      setActive((i) => (i + 1) % words.length);
    }, HOLD_MS);
    return () => clearInterval(id);
  }, [words.length]);

  // Glide the box to the new word's width, in em so it still fits after a resize.
  useEffect(() => {
    const el = box.current;
    const word = el?.children[active] as HTMLElement | undefined;
    if (!el || !word || (active === 0 && !el.style.width)) return;
    const em = parseFloat(getComputedStyle(el).fontSize);
    if (!el.style.width) {
      el.style.width = `${(el.children[0] as HTMLElement).getBoundingClientRect().width / em}em`;
      void el.offsetWidth; // commit the start width, so the first change animates
    }
    el.style.width = `${word.getBoundingClientRect().width / em}em`;
  }, [active]);

  const last = (active + words.length - 1) % words.length;
  return (
    <span className="kw" ref={box}>
      {words.map((word, i) => (
        <span key={word} data-state={i === active ? "on" : i === last ? "out" : "wait"}>
          {word}
        </span>
      ))}
    </span>
  );
}
