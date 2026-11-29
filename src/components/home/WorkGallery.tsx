"use client";

import Link from "next/link";
import { useRef } from "react";
import { Picture } from "@/components/Picture";
import { gallery } from "@/content/copy";

/**
 * "Built here." A normal section: the page scrolls past it, and the row of cards swipes sideways on its own (touch,
 * trackpad, keyboard or the two arrows).
 */
export function WorkGallery() {
  const rowRef = useRef<HTMLDivElement>(null);
  const move = (dir: 1 | -1) => {
    const row = rowRef.current;
    if (!row) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollBy({ left: dir * row.clientWidth * 0.8, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <section className="work" data-nav="light" data-snap="edge" aria-labelledby="work-title" id="work">
      <div className="work-in">
        <div className="work-head">
          <h2 id="work-title" className="h-section">
            Built here<span className="dot">.</span>
          </h2>
          <p>Real pieces off our floor. Every one can carry your label.</p>
          <div className="work-arrows">
            <button type="button" onClick={() => move(-1)} aria-label="Previous pieces">
              ←
            </button>
            <button type="button" onClick={() => move(1)} aria-label="More pieces">
              →
            </button>
          </div>
        </div>
        <div ref={rowRef} className="track-wrap" role="region" aria-label="Products made at Antlertee, scroll sideways" tabIndex={0}>
          <ul className="track">
              {gallery.map((item) => (
                <li key={item.slug}>
                  <Link className="card" href={`/products/${item.slug}/`}>
                    <Picture id={item.image} sizes="(max-width: 860px) 76vw, 24vw" />
                    <span className="tag">{item.tag}</span>
                    <div className="txt">
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </div>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
