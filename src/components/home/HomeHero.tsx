import Link from "next/link";
import { YarnToPack } from "@/components/process/YarnToPack";
import { KeywordSwap } from "@/components/home/KeywordSwap";
import { hero } from "@/content/copy";

/**
 * Home hero: the headline beside the auto-playing "Yarn to pack." animation (knit, cut, stitch, wash, print, pack).
 */
export function HomeHero() {
  return (
    <section className="pr-hero home-hero" data-nav="dark" data-snap="fit" aria-labelledby="hero-title">
      <div className="pr-hero-in">
        <div className="pr-copy">
          <h1 id="hero-title" className="h-page pr-title home-title">
            Yarn to
            <br />
            pack<span className="dot">.</span>
            <span className="home-kicker">
              <span className="sr-only"> {hero.kicker.full}</span>
              <span aria-hidden="true">
                {hero.kicker.before} <KeywordSwap words={hero.kicker.words} /> {hero.kicker.after}
              </span>
            </span>
          </h1>
          <div className="pr-ctas">
            <Link className="pill solid lg" href="/process/#tech-pack">
              Start your drop
            </Link>
            <Link className="pill on-dark lg" href="/products/">
              Peek inside the rack
            </Link>
          </div>
          <ul className="hero-chips" aria-label="Key facts">
            {hero.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <YarnToPack />
      </div>
    </section>
  );
}
