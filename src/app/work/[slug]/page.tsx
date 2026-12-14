import Link from "next/link";
import { notFound } from "next/navigation";
import { Picture } from "@/components/Picture";
import { PostCta } from "@/components/PostCta";
import { QuoteCta } from "@/components/QuoteCta";
import { SITE_URL, brand } from "@/content/site";
import { getWorkCase, workCases } from "@/content/work";
import { absoluteUrl } from "@/lib/media";
import { pageMeta } from "@/lib/meta";
import { jsonLdScript } from "@/lib/json-ld";
import { slotImage } from "@/server/media";

interface Params {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return workCases.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params) {
  const c = getWorkCase((await params).slug);
  if (!c) return {};
  const img = await slotImage(c.images[0]);
  return pageMeta({
    title: `${c.made} for ${c.client}`,
    description: c.summary,
    path: `/work/${c.slug}/`,
    image: { url: img.src, width: img.width, height: img.height, alt: img.alt },
  });
}

export default async function WorkCasePage({ params }: Params) {
  const c = getWorkCase((await params).slug);
  if (!c) notFound();
  const more = workCases.filter((w) => w.slug !== c.slug).slice(0, 2);
  const img = await slotImage(c.images[0]);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: `${c.made} for ${c.client}`,
    description: c.summary,
    image: absoluteUrl(img.src, SITE_URL),
    url: `${SITE_URL}/work/${c.slug}/`,
    creator: { "@type": "Organization", name: brand.name, url: `${SITE_URL}/` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <article aria-labelledby="work-title">
        <header className="page-hero dark post-hero" data-nav="dark" data-snap="fit">
          <p className="br kicker">
            <Link href="/work/">Client work</Link> &nbsp;/&nbsp; {c.client}
          </p>
          <h1 id="work-title" className="h-page post-title">
            {c.made}
            <span className="dot">.</span>
          </h1>
          <p className="lead">{c.summary}</p>
        </header>

        <div className="post-body-wrap" data-nav="light" data-snap="edge">
          <ul className="work-gallery">
            {c.images.map((id, i) => (
              <li key={id}>
                <Picture id={id} sizes="(max-width: 860px) 46vw, 30vw" priority={i === 0} />
              </li>
            ))}
          </ul>
          <div className="post-body prose-lg">
            <h2 className="post-h2">What we made</h2>
            <ul className="post-list">
              {c.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <p>
              More of this kind of work: <Link href={c.related.href}>{c.related.label}</Link>.
            </p>
            <PostCta
              title="Want something like this?"
              text="Send the piece, your quantity and any artwork. We reply with a price and a sample plan."
              whatsappText={`Hi Antlertee, I saw the ${c.client} work and want something similar.`}
            />
          </div>
        </div>
      </article>

      <section className="post-more fit band-ink" data-nav="dark" data-snap="fit" aria-labelledby="more-work-title">
        <h2 id="more-work-title" className="br kicker">
          More client work
        </h2>
        <ul className="blog-grid" style={{ marginTop: "clamp(12px, 3svh, 28px)" }}>
          {more.map((w) => (
            <li key={w.slug} className="blog-item">
              <Link className="blog-card" href={`/work/${w.slug}/`}>
                <span className="blog-media work-media">
                  <Picture id={w.images[0]} sizes="(max-width: 860px) 92vw, 44vw" />
                  <span className="blog-tag br">{w.client}</span>
                </span>
                <h3 className="blog-title">{w.made}</h3>
                <span className="blog-more">See the pieces →</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <QuoteCta />
    </>
  );
}
