import { Picture } from "@/components/Picture";
import { strip } from "@/content/copy";

/**
 * Full-screen run of pieces drifting slowly sideways behind one headline. Time-based (CSS), not scroll-driven; still
 * under reduced motion. The photos are decorative: the set is drawn twice so the loop has no seam.
 */
export function FloorStrip() {
  const shots = (copy: boolean) =>
    strip.map((id) => <Picture key={`${id}${copy ? "-copy" : ""}`} id={id} sizes="(max-width: 860px) 75vw, 40vw" alt="" draggable={false} />);
  return (
    <section className="strip" data-nav="dark" data-snap="fit" aria-labelledby="strip-title">
      <div className="strip-run" aria-hidden="true">
        <div className="strip-track">
          {shots(false)}
          {shots(true)}
        </div>
      </div>
      <h2 id="strip-title" className="strip-title">
        Made to be seen<span className="dot">.</span>
      </h2>
    </section>
  );
}
