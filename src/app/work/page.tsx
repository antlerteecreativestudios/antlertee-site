import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Picture } from "@/components/Picture";
import { QuoteCta } from "@/components/QuoteCta";
import { Reveal } from "@/components/Reveal";
import { SITE_URL, brand } from "@/content/site";
import { workCases } from "@/content/work";
import { pageMeta } from "@/lib/meta";
import { jsonLdScript } from "@/lib/json-ld";

export const metadata = pageMeta({
  title: "Client work: jackets, hoodies, tees and jerseys we made",
  description:
    "Pieces we made for Spotify RADAR Pakistan, Valour, Dream, Prophetic Living and basketball teams: reflective bombers, washed tees, embroidered tees and team kits.",
  path: "/work/",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: `${brand.name} client work`,
  url: `${SITE_URL}/work/`,
  hasPart: workCases.map((c) => ({ "@type": "CreativeWork", name: `${c.client}: ${c.made}`, url: `${SITE_URL}/work/${c.slug}/` })),
};

export default function WorkPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <PageHero id="work-title" title={<>Client<br />work</>} line="Real pieces, made for real brands, teams and events." image="spotify-bomber-back" />

      <section className="section" data-nav="light" data-snap="edge" aria-label="Client work">
        <ul className="blog-grid">
          {workCases.map((c, i) => (
            <Reveal as="li" key={c.slug} delay={(i % 2) * 0.08} className="blog-item">
              <Link className="blog-card" href={`/work/${c.slug}/`}>
                <span className="blog-media work-media">
                  <Picture id={c.images[0]} sizes="(max-width: 860px) 92vw, 44vw" />
                  <span className="blog-tag br">{c.client}</span>
                </span>
                <h2 className="blog-title">{c.made}</h2>
                <p className="blog-sum">{c.summary}</p>
                <span className="blog-more">See the pieces →</span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>

      <QuoteCta title={`Your brand\nnext`} />
    </>
  );
}
