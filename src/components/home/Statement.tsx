import { HeroVideo } from "@/components/HeroVideo";
import { Marquee } from "@/components/Marquee";
import { marquee, statement } from "@/content/copy";

/** The second screen: the statement over a muted loop of the embroidery heads stitching the koi. Static: no scroll-driven effect. */
export function Statement() {
  return (
    <section className="statement fit-bands" data-snap="fit" aria-label="About Antlertee Creative Studios">
      <div className="band band-ink band-main statement-film" data-nav="dark">
        <HeroVideo clip="koi-stitching" lazy />
        <p className="statement-text">{statement.text}</p>
      </div>
      <Marquee items={marquee} />
    </section>
  );
}
