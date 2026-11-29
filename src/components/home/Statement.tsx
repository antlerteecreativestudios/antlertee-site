import { Marquee } from "@/components/Marquee";
import { marquee, statement } from "@/content/copy";

/** The second screen: the statement on paper above the yellow marquee. Static: no scroll-driven effect. */
export function Statement() {
  return (
    <section className="statement fit-bands" data-snap="fit" aria-label="About Antlertee Creative Studios">
      <div className="band band-paper band-main" data-nav="light">
        <p className="statement-text">{statement.text}</p>
      </div>
      <Marquee items={marquee} className="band band-yellow" />
    </section>
  );
}
