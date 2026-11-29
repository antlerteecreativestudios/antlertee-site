"use client";

import { useEffect, useRef, useState } from "react";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/use-media";

/** Short muted loops in public/video/: a wide 1600x900 cut for landscape screens and a tall 720x1280 cut for phones. */
export type HeroClip = "knitting" | "koi-stitching" | "washed-sweats" | "acid-hoodie" | "night-set" | "print-floor";

interface NavigatorHints extends Navigator {
  connection?: { saveData?: boolean };
}

const TALL_QUERY = "(max-aspect-ratio: 1/1)";
/** Files in public/video/ are cached for a year: raise this whenever one is replaced. */
const V = "?v=2";

interface HeroVideoProps {
  clip: HeroClip;
  /** Below the fold: the poster loads lazily and the clip waits until the section is near the screen. */
  lazy?: boolean;
}

/**
 * Full-bleed footage background. The poster is a plain image (a hero's LCP); the clip only starts once the page has
 * loaded and gone idle (and, when `lazy`, once the section nears the screen), fades in over the poster, and pauses
 * off screen. Reduced motion or Data Saver: poster only.
 */
export function HeroVideo({ clip, lazy = false }: HeroVideoProps) {
  const reduce = usePrefersReducedMotion();
  const tall = useMediaQuery(TALL_QUERY, false);
  const [start, setStart] = useState(false);
  const [playing, setPlaying] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (reduce || !box || (navigator as NavigatorHints).connection?.saveData === true) return;
    let idle = 0;
    let timer = 0;
    let io: IntersectionObserver | null = null;
    const go = () => {
      if (!lazy) return setStart(true);
      io = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          setStart(true);
          io?.disconnect();
        },
        { rootMargin: "300px 0px" },
      );
      io.observe(box);
    };
    const schedule = () => {
      // Safari has no requestIdleCallback.
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(go, { timeout: 2500 });
      else timer = window.setTimeout(go, 800);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (idle && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
      io?.disconnect();
    };
  }, [reduce, lazy]);

  const showVideo = start && !reduce;

  useEffect(() => {
    const video = videoRef.current;
    if (!showVideo || !video) return;
    const io = new IntersectionObserver(([entry]) => {
      // A blocked autoplay just leaves the poster in place, which is the intended fallback.
      if (entry?.isIntersecting) video.play().catch(() => setPlaying(false));
      else video.pause();
    });
    io.observe(video);
    return () => io.disconnect();
  }, [showVideo, tall]);

  const cut = tall ? "tall" : "wide";
  return (
    <div className="mh-media" aria-hidden="true" ref={boxRef}>
      <picture>
        <source media={TALL_QUERY} srcSet={`/video/${clip}-tall.webp${V}`} width={1080} height={1920} />
        <img
          src={`/video/${clip}-wide.webp${V}`}
          alt=""
          width={1920}
          height={1080}
          fetchPriority={lazy ? undefined : "high"}
          loading={lazy ? "lazy" : undefined}
          decoding="async"
        />
      </picture>
      {showVideo && (
        <video
          key={cut}
          ref={videoRef}
          className={playing ? "on" : undefined}
          src={`/video/${clip}-${cut}.mp4${V}`}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          disablePictureInPicture
          onPlaying={() => setPlaying(true)}
        />
      )}
    </div>
  );
}
