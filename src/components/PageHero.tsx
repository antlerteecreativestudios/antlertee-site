import type { ReactNode } from "react";
import { HeroVideo, type HeroClip } from "@/components/HeroVideo";
import { Picture } from "@/components/Picture";
import type { ImageId } from "@/content/images";

interface PageHeroProps {
  id: string;
  title: ReactNode;
  line?: string;
  clip?: HeroClip;
  image?: ImageId;
  children?: ReactNode;
}

/**
 * Inner-page hero: one full screen of our own footage (no people), the header floating over it, and a big headline,
 * one short line and optional extras anchored bottom-left on the same --pad edge as the logo.
 */
export function PageHero({ id, title, line, clip, image, children }: PageHeroProps) {
  return (
    <section className="page-hero media-hero" data-nav="dark" data-snap="fit" aria-labelledby={id}>
      {clip ? (
        <HeroVideo clip={clip} />
      ) : (
        image && (
          <div className="mh-media" aria-hidden="true">
            <Picture id={image} sizes="100vw" priority />
          </div>
        )
      )}
      <div className="mh-copy">
        <h1 id={id} className="h-page">
          {title}
          <span className="dot">.</span>
        </h1>
        {line && <p className="lead">{line}</p>}
        {children}
      </div>
    </section>
  );
}
