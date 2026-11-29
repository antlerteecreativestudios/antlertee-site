import type { ReactNode } from "react";
import { HeroVideo, type HeroClip } from "@/components/HeroVideo";

interface PageHeroProps {
  id: string;
  title: ReactNode;
  line: string;
  clip: HeroClip;
  children?: ReactNode;
}

/**
 * Inner-page hero: one full screen of our own footage (no people), the header floating over it, and a big headline,
 * one short line and optional extras anchored bottom-left on the same --pad edge as the logo.
 */
export function PageHero({ id, title, line, clip, children }: PageHeroProps) {
  return (
    <section className="page-hero media-hero" data-nav="dark" data-snap="fit" aria-labelledby={id}>
      <HeroVideo clip={clip} />
      <div className="mh-copy">
        <h1 id={id} className="h-page">
          {title}
          <span className="dot">.</span>
        </h1>
        <p className="lead">{line}</p>
        {children}
      </div>
    </section>
  );
}
