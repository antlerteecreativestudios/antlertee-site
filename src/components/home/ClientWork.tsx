import Link from "next/link";
import { Picture } from "@/components/Picture";
import { Reveal } from "@/components/Reveal";
import { brandLogos, hardGarments, spotify } from "@/content/clients";
import { CollabLockup } from "./CollabLockup";

/**
 * Client work, one screen each, every screen in its own colour mix:
 * collab = ink label strip over paper, hard garments = paper strip over an ink stage, brands = yellow strip over paper.
 */

/**
 * The client logos, each on the colour it was supplied on, running past in one continuous line. The set is drawn
 * twice so the loop has no seam; the copy is hidden from screen readers. Hover or focus pauses it; reduced motion
 * shows the single set as a still, wrapped row (CSS).
 */
export function LogoRun() {
  const tiles = (copy: boolean) =>
    brandLogos.map((b) => (
      <li key={`${b.file}${copy ? "-copy" : ""}`} style={{ background: b.bg }} aria-hidden={copy || undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element -- small client logo files */}
        <img
          src={`/brand/clients/${b.file}.jpg`}
          alt={copy ? "" : b.name}
          width={b.w}
          height={b.h}
          loading="lazy"
          decoding="async"
        />
      </li>
    ));
  return (
    <div className="logo-run">
      <ul className="logo-track" aria-label="Brands we work with">
        {tiles(false)}
        {tiles(true)}
      </ul>
    </div>
  );
}

/** Home: "Antlertee x Spotify" (lockup, short text, three photos of the jackets) with the moving line of client logos along the bottom. */
export function CollabSection() {
  return (
    <section className="cw cw-has-logos fit-bands" data-snap="fit" aria-labelledby="cw-spot-title">
      <div className="band band-ink band-head" data-nav="dark">
        <h2 id="cw-spot-title" className="h-section cw-title">
          Featured collab<span className="dot">.</span>
        </h2>
        <p className="br kicker">{spotify.title}</p>
      </div>
      <div className="band band-paper band-main" data-nav="light">
        <div className="cw-spot">
          <Reveal className="cw-spot-copy">
            <CollabLockup />
            <p>{spotify.text}</p>
            <p>
              <Link className="home-link home-link-ink" href="/work/">
                See all client work <span aria-hidden="true">→</span>
              </Link>
            </p>
          </Reveal>
          <ul className="cw-spot-grid">
            {spotify.images.map((img, i) => (
              <Reveal as="li" key={img.id} delay={i * 0.08}>
                <Picture id={img.id} sizes="(max-width: 860px) 30vw, 20vw" />
              </Reveal>
            ))}
          </ul>
        </div>
        <LogoRun />
      </div>
    </section>
  );
}

/** Home, right under the hero: the client logos as quiet proof before anyone scrolls far. */
export function LogoStrip() {
  return (
    <section className="logo-strip" data-nav="dark" data-snap="edge" aria-labelledby="logo-strip-title">
      <h2 id="logo-strip-title" className="logo-strip-title">
        Made for brands, teams and events
      </h2>
      <LogoRun />
    </section>
  );
}

/** About: "Brands we work with": a heading and the moving line of client logos, only as tall as they need. */
export function BrandsSection({ headingId = "cw-brands-title" }: { headingId?: string }) {
  return (
    <section className="cw cw-brands" data-nav="light" data-snap="edge" aria-labelledby={headingId}>
      <h2 id={headingId} className="h-section cw-title">
        Brands we work with<span className="dot">.</span>
      </h2>
      <LogoRun />
    </section>
  );
}

/** About: a run of pieces we made for one client (Valour), with a short note on how hard they are to make. */
export function HardGarmentsSection() {
  return (
    <section className="cw cw-hard fit-bands" data-snap="fit" aria-labelledby="cw-hard-title">
      <div className="band band-paper band-head" data-nav="light">
        <h2 id="cw-hard-title" className="h-section cw-title">
          {hardGarments.title}
          <span className="dot">.</span>
        </h2>
        <p className="br kicker">{hardGarments.brand}</p>
      </div>
      <div className="band band-ink band-main" data-nav="dark">
        <p className="cw-hard-text">{hardGarments.text}</p>
        <ul className="cw-pieces">
          {hardGarments.pieces.map((p, i) => (
            <Reveal as="li" key={p.id} delay={i * 0.06}>
              <figure>
                <Picture id={p.id} sizes="(max-width: 860px) 44vw, 22vw" />
                <figcaption>
                  <b>{p.title}</b>
                  <span>{p.spec}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Home page client work: the Spotify collab with the brands we make for, as one screen. */
export function ClientWork() {
  return <CollabSection />;
}

/** About page client work: the Valour pieces, then the full brand wall. */
export function ClientWorkAbout() {
  return (
    <>
      <HardGarmentsSection />
      <BrandsSection headingId="about-brands-title" />
    </>
  );
}
