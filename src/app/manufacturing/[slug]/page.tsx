import Link from "next/link";
import { notFound } from "next/navigation";
import { Faq } from "@/components/Faq";
import { PageHero } from "@/components/PageHero";
import { Picture } from "@/components/Picture";
import { QuoteCta } from "@/components/QuoteCta";
import { services } from "@/content/services";
import { SITE_URL, brand } from "@/content/site";
import { getProducts } from "@/lib/cms/content";
import { jsonLdScript } from "@/lib/json-ld";
import { pageMeta } from "@/lib/meta";

interface Params {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) return {};
  return pageMeta({ title: service.seoTitle, description: service.description, path: `/manufacturing/${service.slug}/` });
}

export default async function ServicePage({ params }: Params) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();
  const all = await getProducts();
  const shelf = service.products.flatMap((id) => all.find((p) => p.slug === id) ?? []);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: service.seoTitle,
      description: service.description,
      url: `${SITE_URL}/manufacturing/${service.slug}/`,
      provider: { "@type": "Organization", name: brand.name, url: `${SITE_URL}/` },
      areaServed: "Worldwide",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: service.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <PageHero id="service-title" title={service.title} clip={service.clip} image={service.image}>
        <p>
          <Link className="pill lg" href="/contact/#quote">
            Get my price
          </Link>
        </p>
      </PageHero>

      <section className="post-body-wrap" data-nav="light" data-snap="edge">
        <div className="post-body prose-lg" style={{ paddingTop: "max(var(--nav-clear), 9svh)" }}>
          {service.intro.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <h2 className="post-h2">What we make</h2>
          <ul className="post-list">
            {service.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          {service.sections.map((s) => (
            <div key={s.heading}>
              <h2 className="post-h2">{s.heading}</h2>
              {s.text?.map((text) => (
                <p key={text}>{text}</p>
              ))}
              {s.items && (
                <ul className="post-list">
                  {s.items.map((item) => (
                    <li key={item.name}>
                      <strong>{item.name}.</strong> {item.text}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          {service.reading.length > 0 && (
            <>
              <h2 className="post-h2">Read next</h2>
              <ul className="post-list">
                {service.reading.map((r) => (
                  <li key={r.href}>
                    <Link href={r.href}>{r.label}</Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      <section className="post-more fit band-ink" data-nav="dark" data-snap="fit" aria-labelledby="shelf-title">
        <h2 id="shelf-title" className="h-section">
          {service.gallery ? "On our floor" : "Start from these"}
          <span className="dot">.</span>
        </h2>
        <ul className="blog-grid svc-grid" style={{ marginTop: "clamp(12px, 3svh, 28px)" }}>
          {service.gallery?.map((g) => (
            <li key={g.image} className="blog-item">
              <span className="blog-card">
                <span className="blog-media">
                  <Picture id={g.image} sizes="(max-width: 899px) 46vw, 23vw" />
                </span>
                <h3 className="blog-title">{g.name}</h3>
              </span>
            </li>
          ))}
          {shelf.map((p) => (
            <li key={p.slug} className="blog-item">
              <Link className="blog-card" href={`/products/${p.slug}/`}>
                <span className="blog-media">
                  <Picture id={p.image} sizes="(max-width: 860px) 92vw, 44vw" />
                </span>
                <h3 className="blog-title">{p.name}</h3>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section pg-faq" data-nav="light" aria-labelledby="faq-title">
        <div className="faq-grid">
          <div className="faq-side">
            <h2 id="faq-title" className="h-section">
              Questions<span className="dot">.</span>
            </h2>
          </div>
          <Faq items={service.faqs} />
        </div>
      </section>

      <QuoteCta />
    </>
  );
}
