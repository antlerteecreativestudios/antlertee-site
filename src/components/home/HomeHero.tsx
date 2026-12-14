import Link from "next/link";
import { YarnToPack } from "@/components/process/YarnToPack";
import { hero } from "@/content/copy";

/**
 * Home hero: the headline beside the auto-playing "Yarn to pack." animation (knit, cut, stitch, wash, print, pack).
 */
export function HomeHero() {
  return (
    <section className="pr-hero home-hero" data-nav="dark" data-snap="fit" aria-labelledby="hero-title">
      <div className="pr-hero-in">
        <div className="pr-copy">
          {/* The line under the brand words sits inside the h1 so search engines read what we do. */}
          <h1 id="hero-title" className="h-page pr-title home-title">
            Yarn to
            <br />
            pack<span className="dot">.</span>
            <span className="home-kicker">{hero.kicker}</span>
          </h1>
          <div className="pr-ctas">
            <Link className="pill solid lg" href="/contact/#quote">
              Get my price
            </Link>
            <Link className="home-link" href="/products/">
              Peek inside the rack <span aria-hidden="true">→</span>
            </Link>
          </div>
          <p className="home-facts">{hero.tags.join("  ·  ")}</p>
        </div>
        <YarnToPack />
      </div>
    </section>
  );
}
